const ALLOWED_MIME_TYPES = [
    "application/pdf",
    "image/png",
    "image/jpeg"
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

function validateFile(file) {
    if (!file) {
        return {
            valid: false,
            message: "No file was uploaded."
        };
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return {
            valid: false,
            message: "Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file."
        };
    }

    if (file.size > MAX_FILE_SIZE) {
        return {
            valid: false,
            message: "File is too large. Maximum allowed size is 10 MB."
        };
    }

    return {
        valid: true,
        message: "File is valid."
    };
}

module.exports = {
    validateFile,
    ALLOWED_MIME_TYPES,
    MAX_FILE_SIZE
};