const { createWorker } = require("tesseract.js");
const path = require("node:path");
const workerOptions = { cachePath: path.resolve(__dirname, "../..") };

async function extractTextFromImage(imageBuffer) {
    if (!imageBuffer) {
        throw new Error("Image buffer is required.");
    }

    const worker = await createWorker("eng", 1, workerOptions);

    try {
        const result = await worker.recognize(imageBuffer);

        return result.data.text.trim();
    } finally {
        await worker.terminate();
    }
}

async function extractTextFromImages(imageBuffers) {
    if (!imageBuffers || imageBuffers.length === 0) {
        throw new Error("At least one image is required.");
    }

    const worker = await createWorker("eng", 1, workerOptions);

    try {
        const pageTexts = [];

        for (let index = 0; index < imageBuffers.length; index++) {
            const result = await worker.recognize(imageBuffers[index]);

            pageTexts.push(
                `Page ${index + 1}\n${result.data.text.trim()}`
            );
        }

        return pageTexts.join("\n\n");
    } finally {
        await worker.terminate();
    }
}

module.exports = {
    extractTextFromImage,
    extractTextFromImages
};