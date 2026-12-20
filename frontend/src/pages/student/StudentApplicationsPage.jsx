import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  FileText,
  MapPin,
  Eye,
  XCircle,
  LoaderCircle,
  X,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import {
  getMyApplications,
  getApplicationById,
  withdrawApplication,
} from "../../services/applicationService";

import "./student-applications.css";

const formatDate = (date) => {
  if (!date) return "Not available";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }
  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatStatus = (status) => {
  if (!status) return "Unknown";
  return status
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function StudentApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [withdrawingId, setWithdrawingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyApplications();

        setApplications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch applications:", err);

        setError(
          err.response?.data?.message || "Unable to load your applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  const handleViewDetails = async (applicationId) => {
    try {
      setDetailsLoading(true);
      setActionError("");
      setActionSuccess("");

      const data = await getApplicationById(applicationId);

      setSelectedApplication(data);
    } catch (err) {
      console.error("Failed to fetch application details:", err);

      setActionError(
        err.response?.data?.message || "Unable to load application details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleWithdrawApplication = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(applicationId);
      setActionError("");
      setActionSuccess("");

      const updatedApplication = await withdrawApplication(applicationId);

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === applicationId
            ? {
                ...application,
                status: updatedApplication.status,
                withdrawnAt: updatedApplication.withdrawnAt,
              }
            : application,
        ),
      );

      setSelectedApplication((previous) =>
        previous?._id === applicationId
          ? {
              ...previous,
              status: updatedApplication.status,
              withdrawnAt: updatedApplication.withdrawnAt,
            }
          : previous,
      );

      setActionSuccess("Your application has been withdrawn successfully.");
    } catch (err) {
      console.error("Failed to withdraw application:", err);

      setActionError(
        err.response?.data?.message || "Unable to withdraw this application.",
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <AppLayout activePage="Applications">
      <div className="student-applications-page">
        {actionError && (
          <div className="application-action-error">{actionError}</div>
        )}

        {actionSuccess && (
          <div className="application-action-success">{actionSuccess}</div>
        )}
        {/* Page Header */}
        <section className="applications-page-header">
          <div>
            <span className="applications-kicker">MY PLACEMENT JOURNEY</span>

            <h1>My Applications</h1>

            <p>
              Track your submitted applications and stay updated on your
              placement progress.
            </p>
          </div>

          <div className="applications-header-icon">
            <FileText size={36} strokeWidth={1.5} />
          </div>
        </section>

        {/* Application Summary */}
        <section className="applications-summary">
          <article className="applications-summary-card">
            <span>Total Applications</span>
            <h2>{applications.length}</h2>
            <p>All submitted applications</p>
          </article>

          <article className="applications-summary-card">
            <span>Under Review</span>
            <h2>
              {
                applications.filter((app) => app.status === "under-review")
                  .length
              }
            </h2>
            <p>Currently being reviewed</p>
          </article>

          <article className="applications-summary-card">
            <span>Shortlisted</span>
            <h2>
              {
                applications.filter((app) => app.status === "shortlisted")
                  .length
              }
            </h2>
            <p>Advanced to next stage</p>
          </article>

          <article className="applications-summary-card">
            <span>Selected</span>
            <h2>
              {applications.filter((app) => app.status === "selected").length}
            </h2>
            <p>Successfully selected</p>
          </article>
        </section>

        {/* Applications List */}
        <section className="applications-list-section">
          <div className="applications-list-heading">
            <div>
              <span className="applications-kicker">YOUR ACTIVITY</span>

              <h2>Application History</h2>

              <p>All your submitted placement applications.</p>
            </div>

            <span className="applications-count">
              {applications.length} applications
            </span>
          </div>

          {detailsLoading && (
            <div className="applications-feedback">
              <LoaderCircle className="application-action-spinner" size={22} />
              <p>Loading application details...</p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="applications-feedback">
              <p>Loading your applications...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="applications-error">
              <p>{error}</p>
              <button type="button" onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && applications.length === 0 && (
            <div className="applications-page-empty">
              <BriefcaseBusiness size={34} />

              <h3>No applications yet</h3>

              <p>
                Once you apply for a placement drive, your applications and
                their statuses will appear here.
              </p>
            </div>
          )}

          {/* Application Cards */}
          {!loading && !error && applications.length > 0 && (
            <div className="student-applications-list">
              {applications.map((application) => {
                const drive = application.jobDrive;
                const company = drive?.company;

                return (
                  <article
                    className="student-application-card"
                    key={application._id}
                  >
                    <div className="student-application-main">
                      <div className="student-application-company-icon">
                        <Building2 size={23} />
                      </div>

                      <div className="student-application-info">
                        <h3>{drive?.jobTitle || "Job drive unavailable"}</h3>

                        <p className="student-application-company">
                          {company?.companyName || "Company unavailable"}
                        </p>

                        <div className="student-application-meta">
                          {drive?.location && (
                            <span>
                              <MapPin size={14} />
                              {drive.location}
                            </span>
                          )}

                          {drive?.jobType && (
                            <span>
                              <BriefcaseBusiness size={14} />
                              {formatStatus(drive.jobType)}
                            </span>
                          )}

                          <span>
                            <CalendarDays size={14} />
                            Applied: {formatDate(application.appliedAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="student-application-actions">
                      <div
                        className={`student-application-status status-${application.status}`}
                      >
                        {formatStatus(application.status)}
                      </div>

                      <button
                        type="button"
                        className="application-view-button"
                        onClick={() => handleViewDetails(application._id)}
                        disabled={detailsLoading}
                      >
                        <Eye size={15} />
                        View Details
                      </button>

                      {!["selected", "rejected", "withdrawn"].includes(
                        application.status,
                      ) && (
                        <button
                          type="button"
                          className="application-withdraw-button"
                          onClick={() =>
                            handleWithdrawApplication(application._id)
                          }
                          disabled={withdrawingId === application._id}
                        >
                          {withdrawingId === application._id ? (
                            <LoaderCircle
                              size={15}
                              className="application-action-spinner"
                            />
                          ) : (
                            <XCircle size={15} />
                          )}

                          {withdrawingId === application._id
                            ? "Withdrawing..."
                            : "Withdraw"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Application Details Modal */}
        {selectedApplication && (
          <div
            className="application-modal-overlay"
            onClick={() => setSelectedApplication(null)}
          >
            <div
              className="application-details-modal"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="application-modal-header">
                <div>
                  <span className="applications-kicker">
                    APPLICATION INFORMATION
                  </span>
                  <h2>Application Details</h2>
                </div>

                <button
                  type="button"
                  className="application-modal-close"
                  onClick={() => setSelectedApplication(null)}
                  aria-label="Close application details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="application-modal-body">
                <div className="application-modal-job">
                  <div className="student-application-company-icon">
                    <Building2 size={25} />
                  </div>

                  <div>
                    <h3>
                      {selectedApplication.jobDrive?.jobTitle ||
                        "Job drive unavailable"}
                    </h3>

                    <p>
                      {selectedApplication.jobDrive?.company?.companyName ||
                        "Company unavailable"}
                    </p>
                  </div>
                </div>

                <div className="application-modal-status-row">
                  <span>Current Status</span>

                  <span
                    className={`student-application-status status-${selectedApplication.status}`}
                  >
                    {formatStatus(selectedApplication.status)}
                  </span>
                </div>

                <div className="application-modal-details-grid">
                  <div>
                    <span>Industry</span>
                    <strong>
                      {selectedApplication.jobDrive?.company?.industry ||
                        "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>
                      {selectedApplication.jobDrive?.location ||
                        "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Employment Type</span>
                    <strong>
                      {formatStatus(
                        selectedApplication.jobDrive?.jobType || "",
                      ) || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Applied On</span>
                    <strong>{formatDate(selectedApplication.appliedAt)}</strong>
                  </div>

                  <div>
                    <span>Application Deadline</span>
                    <strong>
                      {formatDate(
                        selectedApplication.jobDrive?.applicationDeadline,
                      )}
                    </strong>
                  </div>

                  {selectedApplication.withdrawnAt && (
                    <div>
                      <span>Withdrawn On</span>
                      <strong>
                        {formatDate(selectedApplication.withdrawnAt)}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="application-modal-cover-letter">
                  <h3>
                    <FileText size={17} />
                    Cover Letter
                  </h3>

                  <p>
                    {selectedApplication.coverLetter?.trim() ||
                      "No cover letter was submitted."}
                  </p>
                </div>
              </div>

              <div className="application-modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedApplication(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
