const photoInput = document.getElementById("photoInput");
const signatureInput = document.getElementById("signatureInput");

const photoPreview = document.getElementById("photoPreview");
const signaturePreview = document.getElementById("signaturePreview");

const preset = document.getElementById("preset");
const processBtn = document.getElementById("processBtn");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const status = document.getElementById("status");

let photo = null;
let signature = null;
let finalPhoto = null;

// Photo Upload
photoInput.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        photo = new Image();

        photo.onload = function () {
            photoPreview.src = photo.src;
            photoPreview.style.display = "block";
            status.textContent = "Photo uploaded successfully!";
        };

        photo.src = URL.createObjectURL(file);
    }
});

// Signature Upload
signatureInput.addEventListener("change", function () {
    const file = this.files[0];

    if (file) {
        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        signature = new Image();

        signature.onload = function () {
            signaturePreview.src = signature.src;
            signaturePreview.style.display = "block";
            status.textContent = "Signature uploaded successfully!";
        };

        signature.src = URL.createObjectURL(file);
    }
});

// Get Preset Settings
function getSettings() {
    const selected = preset.value;

    if (selected === "exam" || selected === "passport") {
        return {
            width: 413,
            height: 531,
            kb: 50
        };
    }

    if (selected === "square") {
        return {
            width: 236,
            height: 236,
            kb: 50
        };
    }

    return {
        width: Number(document.getElementById("customWidth").value),
        height: Number(document.getElementById("customHeight").value),
        kb: Number(document.getElementById("customKB").value)
    };
}

// Convert image to compressed JPEG
function compressImage(width, height, maxKB) {
    if (!photo) {
        alert("Please upload a photo first!");
        return;
    }

    if (!Number.isFinite(width) || !Number.isFinite(height) ||
        !Number.isFinite(maxKB) || width <= 0 || height <= 0 || maxKB <= 0) {
        alert("Enter valid width, height and KB values.");
        return;
    }

    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Center crop to fit the selected dimensions
    const scale = Math.max(width / photo.width, height / photo.height);
    const sourceWidth = width / scale;
    const sourceHeight = height / scale;
    const sourceX = (photo.width - sourceWidth) / 2;
    const sourceY = (photo.height - sourceHeight) / 2;

    ctx.drawImage(
        photo,
        sourceX, sourceY, sourceWidth, sourceHeight,
        0, 0, width, height
    );

    let quality = 0.9;

    function tryCompress() {
        canvas.toBlob(function (blob) {
            if (!blob) {
                status.textContent = "Image processing failed.";
                return;
            }

            if (blob.size <= maxKB * 1024) {
                finalPhoto = blob;
                status.textContent =
                    `Success! Final size: ${(blob.size / 1024).toFixed(2)} KB`;
                return;
            }

            if (quality > 0.1) {
                quality -= 0.1;
                tryCompress();
            } else {
                finalPhoto = null;
                status.textContent =
                    "Could not meet the selected KB limit. Try smaller dimensions.";
            }
        }, "image/jpeg", quality);
    }

    tryCompress();
}

// Process Photo
processBtn.addEventListener("click", function () {
    const settings = getSettings();

    compressImage(
        settings.width,
        settings.height,
        settings.kb
    );
});

// Download Photo
document.getElementById("downloadPhoto").addEventListener("click", function () {
    if (!finalPhoto) {
        alert("Please fix your photo first!");
        return;
    }

    const url = URL.createObjectURL(finalPhoto);
    const link = document.createElement("a");

    link.href = url;
    link.download = "fixed-photo.jpg";
    link.click();

    URL.revokeObjectURL(url);
});

// Download Signature
document.getElementById("downloadSignature").addEventListener("click", function () {
    if (!signature) {
        alert("Please upload a signature first!");
        return;
    }

    const signatureCanvas = document.createElement("canvas");
    signatureCanvas.width = signature.width;
    signatureCanvas.height = signature.height;

    signatureCanvas.getContext("2d").drawImage(
        signature, 0, 0
    );

    signatureCanvas.toBlob(function (blob) {
        if (!blob) {
            alert("Signature processing failed.");
            return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "fixed-signature.png";
        link.click();

        URL.revokeObjectURL(url);
    }, "image/png");
});
