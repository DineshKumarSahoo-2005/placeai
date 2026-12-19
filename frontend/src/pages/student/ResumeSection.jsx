import { useEffect, useState } from "react";
import {
  FileText,
  LoaderCircle,
  Upload,
  Eye,
  Download,
  Trash2,
} from "lucide-react";
import {
  getResume,
  uploadResume,
  viewResume,
  downloadResume,
  deleteResume,
} from "../../services/resumeService";

function ResumeSection() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchResume = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getResume();
      setResume(response.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setResume(null);
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to retrieve resume information.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      await uploadResume(file);

      setSuccess("Resume uploaded successfully!");
      await fetchResume();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to upload resume. Please try again.",
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleViewResume = async () => {
    try {
      setError("");

      const blob = await viewResume();
      const fileURL = URL.createObjectURL(blob);

      window.open(fileURL, "_blank");

      // Release the temporary browser URL after some time.
      setTimeout(() => URL.revokeObjectURL(fileURL), 60000);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to open resume.");
    }
  };

  const handleDownloadResume = async () => {
    try {
      setError("");

      const blob = await downloadResume();
      const fileURL = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = fileURL;
      link.download = resume?.originalName || "resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(fileURL);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to download resume.");
    }
  };

  const handleDeleteResume = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your uploaded resume?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteResume();

      setResume(null);
      setSuccess("Resume deleted successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete resume.");
    }
  };

  if (loading) {
    return (
      <div className="profile-placeholder-content">
        <LoaderCircle size={28} className="animate-spin" />
        <p>Loading resume information...</p>
      </div>
    );
  }

  return (
    <div className="resume-section">
      <div className="resume-section-header">
        <div>
          <h3>Resume Management</h3>
          <p>
            Upload and manage your latest resume for placement opportunities.
          </p>
        </div>
      </div>

      {error && <p className="resume-message error">{error}</p>}
      {success && <p className="resume-message success">{success}</p>}

      {resume && (
        <div className="resume-current">
          <FileText size={28} />

          <div className="resume-current-info">
            <h4>{resume.originalName}</h4>
            <p>Your resume is currently uploaded.</p>

            <div className="resume-actions">
              <button
                type="button"
                className="resume-action-button"
                onClick={handleViewResume}
              >
                <Eye size={16} />
                View
              </button>

              <button
                type="button"
                className="resume-action-button"
                onClick={handleDownloadResume}
              >
                <Download size={16} />
                Download
              </button>

              <button
                type="button"
                className="resume-action-button resume-delete-button"
                onClick={handleDeleteResume}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="resume-upload-box">
        <Upload size={32} />
        <h4>{resume ? "Replace your resume" : "Upload your resume"}</h4>
        <p>Choose a PDF file up to 5 MB.</p>

        <label className="resume-upload-button">
          {uploading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={17} />
              {resume ? "Choose New Resume" : "Choose PDF File"}
            </>
          )}

          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={uploading}
            hidden
          />
        </label>
      </div>
    </div>
  );
}

export default ResumeSection;
