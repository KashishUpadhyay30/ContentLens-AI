const fs = require("fs");

async function testUpload() {
    const filePath = "C:\\Users\\kashish\\Downloads\\unthinkable.pdf";

    const formData = new FormData();

    const fileBuffer = fs.readFileSync(filePath);

    const file = new File(
        [fileBuffer],
        "unthinkable.pdf",
        {
            type: "application/pdf"
        }
    );

    formData.append("file", file);

    console.log("Uploading PDF...");

    const response = await fetch(
        "http://localhost:5000/api/analyze",
        {
            method: "POST",
            body: formData
        }
    );

    console.log("Status:", response.status);

    const result = await response.text();

    console.log(result);
}

testUpload().catch((error) => {
    console.error("Test failed:", error);
});