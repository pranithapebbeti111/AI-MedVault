const crypto = require("crypto");

const encryptFile = (fileBuffer) => {
    // Get encryption key from environment variables
    const key = Buffer.from(process.env.AES_SECRET_KEY, "hex");

    if (key.length !== 32) {
        throw new Error("AES key must be exactly 32 bytes");
    }

    // Generate a unique 12-byte initialization vector
    const iv = crypto.randomBytes(12);

    // Create AES-256-GCM cipher
    const cipher = crypto.createCipheriv(
        "aes-256-gcm",
        key,
        iv
    );

    // Encrypt the file
    const encrypted = Buffer.concat([
        cipher.update(fileBuffer),
        cipher.final()
    ]);

    // Get authentication tag
    const authTag = cipher.getAuthTag();

    return {
        encryptedData: encrypted,
        iv: iv.toString("hex"),
        authTag: authTag.toString("hex")
    };
};

const decryptFile = (encryptedData, iv, authTag) => {
    const key = Buffer.from(process.env.AES_SECRET_KEY, "hex");

    if (key.length !== 32) {
        throw new Error("AES key must be exactly 32 bytes");
    }

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        key,
        Buffer.from(iv, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTag, "hex"));

    return Buffer.concat([
        decipher.update(encryptedData),
        decipher.final()
    ]);
};

module.exports = {
    encryptFile,
    decryptFile
};