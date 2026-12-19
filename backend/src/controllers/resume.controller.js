const resumeService = require("../services/resume.service");

// Upload or replace resume
const uploadResume = async (req, res, next) => {
  try {
    const resume = await resumeService.uploadResume(req.user.id, req.file);

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      data: {
        _id: resume._id,
        originalName: resume.originalName,
        mimeType: resume.mimeType,
        fileSize: resume.fileSize,
        createdAt: resume.createdAt,
        updatedAt: resume.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get logged-in student's resume
const getResume = async (req, res, next) => {
  try {
    const resume = await resumeService.getResume(req.user.id);

    res.status(200).json({
      success: true,
      message: "Resume retrieved successfully",
      data: resume,
    });
  } catch (error) {
    next(error);
  }
};

const viewResume = async (req, res, next) => {
  try {
    const resume = await resumeService.getResumeFile(req.user.id);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline");

    res.sendFile(resume.filePath, (error) => {
      if (error && !res.headersSent) {
        next(error);
      } else if (error) {
        res.destroy(error);
      }
    });
  } catch (error) {
    next(error);
  }
};

const downloadResume = async (req, res, next) => {
  try {
    const resume = await resumeService.getResumeFile(req.user.id);

    res.download(resume.filePath, resume.originalName, (error) => {
      if (error && !res.headersSent) {
        next(error);
      } else if (error) {
        res.destroy(error);
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete logged-in student's resume
const deleteResume = async (req, res, next) => {
  try {
    await resumeService.deleteResume(req.user.id);

    res.status(200).json({
      success: true,
      message: "Resume deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadResume,
  getResume,
  viewResume,
  downloadResume,
  deleteResume,
};
