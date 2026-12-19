const Resume = require("../models/Resume");
const StudentProfile = require("../models/StudentProfile");
const AppError = require("../utils/AppError");
const fs = require("fs/promises");
const path = require("path");

const uploadDirectory = path.resolve(__dirname, "../../uploads/resumes");

const validateResumePath = (filePath) => {
  const resolvedPath = path.resolve(filePath);
  const relativePath = path.relative(uploadDirectory, resolvedPath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    throw new AppError("Invalid resume file path", 400);
  }

  return resolvedPath;
};

const formatResumeData = (resume) => {
  return {
    _id: resume._id,
    originalName: resume.originalName,
    mimeType: resume.mimeType,
    fileSize: resume.fileSize,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
};

// Get logged-in student's resume
const getResume = async (userId) => {
  const studentProfile = await StudentProfile.findOne({
    user: userId,
  });

  if (!studentProfile) {
    throw new AppError("Student profile not found", 404);
  }

  const resume = await Resume.findOne({
    student: studentProfile._id,
  });

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  return formatResumeData(resume);
};


const getResumeFile = async (userId) => {
  const studentProfile = await StudentProfile.findOne({
    user: userId,
  });

  if (!studentProfile) {
    throw new AppError("Student profile not found", 404);
  }

  // Retrieve the original database document
  const resume = await Resume.findOne({
    student: studentProfile._id,
  });

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  const safePath = validateResumePath(resume.filePath);

  try {
    await fs.access(safePath);
  } catch {
    throw new AppError("Resume file not found in storage", 404);
  }

  return {
    ...resume.toObject(),
    filePath: safePath,
  };
};


const uploadResume = async (userId, file) => {
  if (!file) {
    throw new AppError("Please upload a resume PDF", 400);
  }
   // Validate the newly uploaded file path
  const newFilePath = validateResumePath(file.path);

  let databaseUpdated = false;

  try {
    const studentProfile = await StudentProfile.findOne({
      user: userId,
    });

    if (!studentProfile) {
      throw new AppError("Student profile not found", 404);
    }

    const existingResume = await Resume.findOne({
      student: studentProfile._id,
    });

    let resume;

    if (existingResume) {
      const oldFilePath = validateResumePath(existingResume.filePath);

      resume = await Resume.findOneAndUpdate(
        { _id: existingResume._id },
        {
          originalName: file.originalname,
          fileName: file.filename,
          filePath: newFilePath,
          mimeType: file.mimetype,
          fileSize: file.size,
        },
        {
          new: true,
          runValidators: true,
        },
      );

      databaseUpdated = true;

      // Clean up the previous PDF after successful replacement
      await fs.unlink(oldFilePath).catch(() => {});
    } else {
      resume = await Resume.create({
        student: studentProfile._id,
        originalName: file.originalname,
        fileName: file.filename,
        filePath: newFilePath,
        mimeType: file.mimetype,
        fileSize: file.size,
      });

      databaseUpdated = true;
    }

    return resume;
  } catch (error) {
    if (!databaseUpdated) {
      await fs.unlink(file.path).catch(() => {});
    }

    if (error.code === 11000) {
      throw new AppError(
        "A resume already exists for this student. Please try again.",
        409,
      );
    }

    throw error;
  }
};

const deleteResume = async (userId) => {
  const studentProfile = await StudentProfile.findOne({
    user: userId,
  });

  if (!studentProfile) {
    throw new AppError("Student profile not found", 404);
  }

  const resume = await Resume.findOne({
    student: studentProfile._id,
  });

  if (!resume) {
    throw new AppError("Resume not found", 404);
  }

  const safePath = validateResumePath(resume.filePath);

  // Remove the database record first
  await Resume.deleteOne({
    _id: resume._id,
  });

  // Clean up the physical PDF
  try {
    await fs.unlink(safePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      // Log cleanup failure for later recovery
      console.error("Resume file cleanup failed:", error);
    }
  }

  return true;
};

module.exports = {
  getResume,
  getResumeFile,
  uploadResume,
  deleteResume,
};
