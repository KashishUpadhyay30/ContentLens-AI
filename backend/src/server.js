const express=require('express');const path=require('node:path');const app=express();
const PORT=Number(process.env.PORT||5000);
app.disable('x-powered-by');
app.use(express.json({limit:'16kb'}));
app.get('/api/health',(req,res)=>res.json({success:true,aiEnabled:process.env.CONTENTLENS_AI_ENABLED==='true'&&!!process.env.GROQ_API_KEY}));
app.use('/api',require('./routes/analysisRoutes'));
app.use(express.static(path.resolve(__dirname,'../public')));
app.listen(PORT,'0.0.0.0',()=>console.log(`ContentLens AI listening on ${PORT}`));
