const { PDFParse } = require("pdf-parse");

async function extractTextFromPdf(buffer) {
    if (!buffer) {
        throw new Error("PDF buffer is required.");
    }

    const parser = new PDFParse({
        data: buffer
    });

    try {
        const result = await parser.getText();

        return {
            text: result.text.trim(),
            pageCount: result.total ?? result.pages?.length ?? null
        };
    } finally {
        await parser.destroy();
    }
}

async function renderPdfPages(buffer) {
    if (!buffer) {
        throw new Error("PDF buffer is required.");
    }

    const parser = new PDFParse({
        data: buffer
    });

    try {
        const result = await parser.getScreenshot({
            scale: 1,
            imageBuffer: true,
            imageDataUrl: false
        });

        return result.pages.map((page) => page.data);
    } finally {
        await parser.destroy();
    }
}

module.exports = {
    extractTextFromPdf,
    renderPdfPages
};