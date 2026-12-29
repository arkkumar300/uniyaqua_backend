// configs/uploadToCloud.js
const path = require("path");
const fs = require("fs/promises");
const { bucket } = require("./gcpStorage");

/**
 * Upload a local file to GCS, delete it locally, return its public URL.
 * @param {string} locaFilePath - path relative to "public/" or an absolute path
 */
const uploadToCloud = async (localFilePath) => {
  if (!localFilePath) throw new Error("No file path provided");

  const absolutePath = path.resolve(localFilePath); // normalize relative → absolute
  console.log("Resolved path:", absolutePath);

  try {
    await fs.access(absolutePath); // throws ENOENT if missing
  } catch {
    throw new Error(`Local file does not exist: ${absolutePath}`);
  }

  const fileName = path.basename(absolutePath);
  const destination = `public/${Date.now()}-${fileName}`;

  try {
    await bucket.upload(absolutePath, {
      destination,
      metadata: { cacheControl: "public, max-age=31536000" },
    });

    await fs.unlink(absolutePath); // only after successful upload

    return {
      message: "Success",
      url: `https://storage.googleapis.com/${bucket.name}/${destination}`,
    };
  } catch (error) {
    console.error("GCS upload failed:", error);
    throw error;
  }
};
const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

module.exports = uploadToCloud;