const express = require("express");
const router = express.Router();

const resumeController = require("../controllers/resume.controller");
const authenticate = require("../middleware/authenticate");
const authorizeRoles = require("../middleware/authorizeRoles");
const uploadResume = require("../middleware/upload.middleware");
const validatePdf = require("../middleware/validatePdf.middleware");

// All routes require authentication and student role
router.use(authenticate);
router.use(authorizeRoles("student"));

// Upload or replace resume
router.post(
  "/",
  uploadResume.single("resume"),
  validatePdf,
  resumeController.uploadResume,
);

// Get resume metadata
router.get("/", resumeController.getResume);

// View resume in browser
router.get("/view", resumeController.viewResume);

// Download resume
router.get("/download", resumeController.downloadResume);

// Delete resume
router.delete("/", resumeController.deleteResume);

module.exports = router;
