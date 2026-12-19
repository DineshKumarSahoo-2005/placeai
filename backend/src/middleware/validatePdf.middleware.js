const fs = require("fs/promises");
const AppError = require("../utils/AppError");

const validatePdf = async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Please upload a resume PDF", 400));
  }

  let fileHandle;

  try {
    fileHandle = await fs.open(req.file.path, "r");

    const header = Buffer.alloc(5);
    const { bytesRead } = await fileHandle.read(header, 0, 5, 0);

    const isPdf = bytesRead === 5 && header.toString("ascii") === "%PDF-";

    if (!isPdf) {
      throw new AppError("Invalid PDF file", 400);
    }

    next();
  } catch (error) {
    // Remove invalid or unreadable uploaded files
    await fs.unlink(req.file.path).catch(() => {});
    next(error);
  } finally {
    if (fileHandle) {
      await fileHandle.close().catch(() => {});
    }
  }
};

module.exports = validatePdf;
