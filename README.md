# Social Media Content Analyzer

A web-based application that analyzes social media content uploaded as PDF documents or images. The application extracts text using PDF text extraction and OCR, then evaluates the content for engagement potential and provides actionable improvement suggestions.

## Overview

Social Media Content Analyzer is designed to help users understand the quality and engagement potential of their social media content before publishing it.

Users can upload a PDF, PNG, JPG, or JPEG file through a drag-and-drop interface. The backend extracts readable text from the uploaded document and analyzes the content using multiple engagement signals.

The application supports both normal PDFs containing selectable text and scanned/image-based PDFs through OCR fallback.

## Key Features

- PDF document upload
- PNG, JPG, and JPEG image upload
- Drag-and-drop file upload
- File type validation
- 10 MB file size limit
- PDF text extraction
- OCR for images
- OCR fallback for scanned PDFs
- Extracted text preview
- Overall engagement score
- CTA (Call-to-Action) analysis
- Hashtag analysis
- Content structure analysis
- Content depth analysis
- Discoverability analysis
- Word count
- Sentence count
- Hashtag count
- Content strengths
- Engagement improvement suggestions
- Responsive frontend interface
- Backend error handling

## How It Works
```text

User uploads PDF/Image
        |
        v
Frontend validates file
        |
        v
Express API receives upload
        |
        v
File validation
        |
        +----------------------+
        |                      |
        v                      v
      PDF                   Image
        |                      |
        v                      v
 PDF text extraction          OCR
        |
        v
 Is enough text available?
        |
     +--+--+
     |     |
    Yes    No
     |     |
     |     v
     |    Render PDF pages
     |     |
     |     v
     |    OCR
     |     |
     +-----+
        |
        v
Extracted text
        |
        v
Content Analyzer
        |
        v
Engagement Analysis
        |
        +-------------------------------+
        |               |               |
        v               v               v
   Score & Rating   Strengths     Suggestions
        |
        v
Frontend Analysis Dashboard
```

Analysis Signals

The application analyzes several characteristics of the extracted content.

Engagement Score

Provides an overall engagement score out of 100 based on the detected content signals.

CTA Analysis

Evaluates whether the content encourages the audience to take an action.

Examples include:

Commenting
Sharing
Following
Learning more
Taking another intended action
Hashtag Analysis

Detects hashtags within the content and uses their presence as part of the discoverability analysis.

Content Structure

Evaluates structural characteristics of the content, including how clearly the message is presented.

Content Depth

Provides a signal representing the amount and richness of information contained within the extracted content.

Discoverability

Evaluates discoverability-related signals such as hashtag usage and other content characteristics.

Strengths

Identifies positive characteristics detected in the uploaded content.

Improvement Suggestions

Provides practical recommendations that can help improve engagement and content quality.

Tech Stack
Frontend
React
Vite
JavaScript
CSS
Backend
Node.js
Express.js
Multer
PDF processing
OCR
Project Structure
```text
social-media-content-analyzer/
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── analysisRoutes.js
│   │   │
│   │   ├── services/
│   │   │   ├── contentAnalyzer.js
│   │   │   ├── ocrService.js
│   │   │   └── pdfService.js
│   │   │
│   │   ├── utils/
│   │   │   └── fileValidator.js
│   │   │
│   │   └── server.js
│   │
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```
Getting Started
Prerequisites

Make sure you have the following installed:

Node.js
npm
Git
Installation

Clone the repository:

git clone https://github.com/KashishUpadhyay30/social-media-content-analyzer.git

Move into the project directory:

cd social-media-content-analyzer
Backend Setup

Open a terminal in the project root and run:

cd backend
npm install

Start the backend development server:

npm run dev

The backend runs on:

http://localhost:5000
Frontend Setup

Open another terminal from the project root:

cd frontend
npm install

Start the frontend development server:

npm run dev

The frontend runs on:

http://localhost:5173

Open the frontend URL in a browser to use the application.

API
Analyze Uploaded Content
POST /api/analyze

The endpoint accepts a multipart/form-data request.

Request

The uploaded file must be sent using the file field.

file: <PDF or image>
Supported Formats
PDF
PNG
JPG
JPEG
Maximum File Size
10 MB
Example Response
{
  "success": true,
  "message": "File analyzed successfully.",
  "data": {
    "fileName": "example.pdf",
    "fileType": "application/pdf",
    "fileSize": 123456,
    "pageCount": 2,
    "extractionMethod": "pdf-text",
    "extractedText": "Extracted document content...",
    "analysis": {
      "score": 76,
      "rating": "Good"
    }
  }
}
Document Processing
PDF Processing

For PDF files, the application first attempts normal PDF text extraction.

If the extracted text is insufficient, the application treats the PDF as a scanned document:

PDF pages are rendered as images.
OCR is applied to the rendered pages.
The extracted text is combined.
The content is passed to the analyzer.
Image Processing

For PNG, JPG, and JPEG files:

The image is validated.
OCR extracts readable text.
The extracted text is passed to the content analyzer.
The analysis results are returned to the frontend.
File Validation

The application validates uploaded files on the frontend and backend.

Validation includes:

Supported MIME types
File extension
Maximum file size
Missing file handling
Readable content verification

Files larger than 10 MB are rejected.

Error Handling

The backend handles common upload and processing failures, including:

Unsupported file types
Files exceeding the size limit
Missing files
Empty extracted content
PDF extraction failures
OCR processing failures
General document processing errors

The API returns appropriate error messages and HTTP status codes to the frontend.

User Interface

The application provides:

Clean upload interface
Drag-and-drop support
File selection and removal
Processing/loading state
Error feedback
Analysis dashboard
Engagement score display
Content signal visualization
Strength and improvement sections
Extracted content preview
Example Analysis

An analysis result can include:

Engagement Score: 76/100

Words: 59
Sentences: 3
Hashtags: 5

Content Signals:
- Engagement Potential
- Content Structure
- Content Depth
- Discoverability

Strengths:
- Clear opening hook
- Concise sentences
- Concrete information

Improvement Suggestions:
- Add a question to encourage comments
- Add a stronger call-to-action
- Improve audience interaction opportunities
Security and Repository Hygiene

The repository excludes generated dependencies and environment-specific files using .gitignore.

Ignored files include:

node_modules/
.env
.env.local
dist/
.DS_Store

Environment variables and installed dependencies should not be committed to source control.

Limitations
OCR accuracy depends on image quality and document resolution.
Complex PDF layouts may affect the formatting of extracted text.
Poor-quality scans may produce inaccurate OCR results.
Analysis quality depends on the amount and quality of extracted text.
The current version is intended primarily for local development and demonstration.
Future Improvements

Possible future enhancements include:

Platform-specific analysis for Instagram, LinkedIn, and X
AI-powered caption rewriting
Automatic hashtag recommendations
Tone and sentiment analysis
Audience-specific recommendations
Readability scoring
Content originality analysis
Exportable PDF analysis reports
User accounts and authentication
Analysis history
Cloud deployment
Automated tests
CI/CD integration
Running the Application

Start the backend:

cd backend
npm install
npm run dev

Start the frontend in a separate terminal:

cd frontend
npm install
npm run dev

Then open:

http://localhost:5173
Repository

GitHub:

https://github.com/KashishUpadhyay30/social-media-content-analyzer

Author

Kashish Upadhyay

GitHub:
https://github.com/KashishUpadhyay30

License

This project was developed for educational, technical assessment, and demonstration purposes.
