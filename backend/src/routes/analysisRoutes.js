const express=require('express');
const multer=require('multer');
const {validateFile}=require('../utils/fileValidator');
const {extractTextFromPdf,renderPdfPages}=require('../services/pdfService');
const {extractTextFromImage,extractTextFromImages}=require('../services/ocrService');
const {analyzeContent}=require('../services/contentAnalyzer');
const {evaluate,PLATFORMS}=require('../services/intelligence');
const router=express.Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:4*1024*1024,files:1,fields:4,fieldSize:12000,parts:5}});
let active=false;
router.post('/analyze',(req,res,next)=>{
  if(active)return res.status(429).json({success:false,message:'Another analysis is running. Try again shortly.'});
  active=true;res.once('finish',()=>{active=false;});res.once('close',()=>{active=false;});next();
},upload.single('file'),async(req,res)=>{
  const start=Date.now();
  req.body=req.body||{};
  const platform=req.body.platform||'Instagram';
  const guidelines=req.body.guidelines||'';const caption=req.body.caption||'';
  if(!PLATFORMS.includes(platform)||typeof guidelines!=='string'||guidelines.length>2000||typeof caption!=='string'||caption.length>6000) return res.status(400).json({success:false,message:'Invalid platform, caption or guidelines.'});
  if(!req.file&&!caption.trim())return res.status(400).json({success:false,message:'Upload a file or enter a caption.'});
  if(req.file){const validation=validateFile(req.file);if(!validation.valid)return res.status(400).json({success:false,message:validation.message});}
  let extractedText='',pageCount=null,extractionMethod='caption',images=[],notes=[];
  try{
    if(req.file?.mimetype==='application/pdf'){
      const pdf=await extractTextFromPdf(req.file.buffer);pageCount=pdf.pageCount;
      if(pageCount>3)return res.status(400).json({success:false,message:'Demo supports PDFs of up to three pages.'});
      extractedText=pdf.text||'';extractionMethod='pdf-text';
      if(extractedText.replace(/\s/g,'').length<20||process.env.CONTENTLENS_AI_ENABLED==='true'){
        const pages=await renderPdfPages(req.file.buffer);
        if(extractedText.replace(/\s/g,'').length<20){extractedText=await extractTextFromImages(pages);extractionMethod='ocr';}
        if(process.env.CONTENTLENS_AI_ENABLED==='true')images=pages.map(buffer=>({buffer:Buffer.from(buffer),mime:'image/png'}));
      }
    }else if(req.file){
      images=[{buffer:req.file.buffer,mime:req.file.mimetype}];extractionMethod='ocr';
      try{extractedText=await extractTextFromImage(req.file.buffer);}catch{notes.push('OCR failed; optional vision analysis may still work.');}
    }
    const combined=[caption,extractedText].filter(Boolean).join('\n\n').slice(0,12000);
    const intelligence=await evaluate({textContent:combined,images,platform,guidelines});
    if(!combined.trim()&&intelligence.mode!=='MULTIMODAL_AI')notes.push('No text was detected; a text-only score is unavailable.');
    res.json({success:true,data:{fileName:req.file?.originalname||'Text caption',fileType:req.file?.mimetype||'text/plain',fileSize:req.file?.size||0,pageCount,extractionMethod,extractedText,analysis:combined.trim()?analyzeContent(combined):null,intelligence,platform,notes,latencyMs:Date.now()-start}});
  }catch(error){console.warn('Document analysis failed:',error.name);res.status(422).json({success:false,message:'Could not process this file. Try a smaller, valid image or PDF.'});}
});
router.use((error,req,res,next)=>{if(!error)return next();res.status(400).json({success:false,message:error instanceof multer.MulterError?'Upload exceeds demo limits.':'Invalid upload.'});});
module.exports=router;
