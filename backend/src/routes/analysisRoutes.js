const express = require("express");
const multer = require("multer");

const { validateFile } = require("../utils/fileValidator");

const {
    extractTextFromPdf,
    renderPdfPages
} = require("../services/pdfService");

const {
    extractTextFromImage,
    extractTextFromImages
} = require("../services/ocrService");

const {
    analyzeContent
} = require("../services/contentAnalyzer");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Multer configuration
|--------------------------------------------------------------------------
*/

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

/*
|--------------------------------------------------------------------------
| POST /api/analyze
|--------------------------------------------------------------------------
*/

router.post(
    "/analyze",
    upload.single("file"),
    async (req, res) => {

        /*
        |--------------------------------------------------------------------------
        | Validate uploaded file
        |--------------------------------------------------------------------------
        */

        const validation = validateFile(req.file);

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message
            });
        }

        try {

            let extractedText = "";
            let pageCount = null;
            let extractionMethod = "";

            /*
            |--------------------------------------------------------------------------
            | PDF
            |--------------------------------------------------------------------------
            */

            if (
                req.file.mimetype ===
                "application/pdf"
            ) {

                console.log(
                    "Processing PDF:",
                    req.file.originalname
                );

                /*
                Extract normal PDF text first
                */

                const pdfResult =
                    await extractTextFromPdf(
                        req.file.buffer
                    );

                extractedText =
                    pdfResult.text || "";

                pageCount =
                    pdfResult.pageCount || null;

                extractionMethod =
                    "pdf-text";

                /*
                |--------------------------------------------------------------------------
                | Scanned PDF fallback
                |--------------------------------------------------------------------------
                |
                | Some PDFs contain images instead of
                | actual selectable text.
                |
                | If almost no text was extracted,
                | render the PDF pages as images and
                | run OCR on those images.
                |
                */

                if (
                    extractedText
                        .replace(/\s+/g, "")
                        .length < 20
                ) {

                    console.log(
                        "Very little PDF text detected."
                    );

                    console.log(
                        "Falling back to OCR..."
                    );

                    const pageImages =
                        await renderPdfPages(
                            req.file.buffer
                        );

                    extractedText =
                        await extractTextFromImages(
                            pageImages
                        );

                    extractionMethod =
                        "ocr";
                }
            }

            /*
            |--------------------------------------------------------------------------
            | Image
            |--------------------------------------------------------------------------
            */

            else {

                console.log(
                    "Processing image:",
                    req.file.originalname
                );

                extractedText =
                    await extractTextFromImage(
                        req.file.buffer
                    );

                extractionMethod =
                    "ocr";
            }

            /*
            |--------------------------------------------------------------------------
            | Verify extracted content
            |--------------------------------------------------------------------------
            */

            if (
                !extractedText ||
                !extractedText.trim()
            ) {

                return res.status(422).json({
                    success: false,
                    message:
                        "No readable text could be extracted from this document."
                });
            }

            /*
            |--------------------------------------------------------------------------
            | Analyze extracted content
            |--------------------------------------------------------------------------
            |
            | IMPORTANT:
            |
            | analyzeContent MUST happen AFTER
            | text extraction.
            |
            */

            const analysis =
                analyzeContent(
                    extractedText
                );

            /*
            |--------------------------------------------------------------------------
            | Response
            |--------------------------------------------------------------------------
            */

            return res.json({
                success: true,

                message:
                    "File analyzed successfully.",

                data: {

                    fileName:
                        req.file.originalname,

                    fileType:
                        req.file.mimetype,

                    fileSize:
                        req.file.size,

                    pageCount,

                    extractionMethod,

                    extractedText,

                    analysis
                }
            });

        } catch (error) {

            /*
            |--------------------------------------------------------------------------
            | Document processing error
            |--------------------------------------------------------------------------
            */

            console.error(
                "DOCUMENT PROCESSING ERROR:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    "Unable to process the document.",

                error:
                    error.name ||
                    "ProcessingError"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| Multer / Upload Error Handler
|--------------------------------------------------------------------------
*/

router.use(
    (error, req, res, next) => {

        /*
        | Multer-specific errors
        */

        if (
            error instanceof multer.MulterError
        ) {

            return res.status(400).json({

                success: false,

                message:
                    `Upload error: ${error.message}`
            });
        }

        /*
        | Other upload errors
        */

        if (error) {

            console.error(
                "Upload error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Unable to upload or process the file."
            });
        }

        next();
    }
);

module.exports = router;