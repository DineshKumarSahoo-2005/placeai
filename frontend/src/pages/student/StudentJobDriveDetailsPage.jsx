import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  IndianRupee,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import {
  getPublishedJobDriveById,
  checkJobDriveEligibility,
  applyForJobDrive,
} from "../../services/studentJobDriveService";

import "./student-job-drive-details.css";

const formatDate = (date) => {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatSalary = (salary) => {
  if (salary === undefined || salary === null || salary === "") {
    return "Not disclosed";
  }

  const amount = Number(salary);

  if (Number.isNaN(amount)) return "Not disclosed";

  return `₹${amount.toLocaleString("en-IN")}`;
};

export default function StudentJobDriveDetailsPage() {
  const { id } = useParams();

  const [jobDrive, setJobDrive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eligibility, setEligibility] = useState(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applicationError, setApplicationError] = useState("");
  const [applicationSuccess, setApplicationSuccess] = useState("");

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPublishedJobDriveById(id);
        setJobDrive(data);
      } catch (err) {
        console.error("Failed to fetch job details:", err);

        setError(err.response?.data?.message || "Unable to load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  const handleCheckEligibility = async () => {
    try {
      setEligibilityLoading(true);
      setEligibilityError("");
      setEligibility(null);

      const result = await checkJobDriveEligibility(id);

      setEligibility(result);
    } catch (err) {
      console.error("Eligibility check failed:", err);

      setEligibilityError(
        err.response?.data?.message ||
          "Unable to check your eligibility. Please try again.",
      );
    } finally {
      setEligibilityLoading(false);
    }
  };

  const handleApplyForJob = async (event) => {
    event.preventDefault();

    try {
      setApplying(true);
      setApplicationError("");
      setApplicationSuccess("");

      await applyForJobDrive(id, coverLetter);

      setApplicationSuccess(
        "Your application has been submitted successfully!",
      );

      setCoverLetter("");
    } catch (err) {
      console.error("Application submission failed:", err);

      setApplicationError(
        err.response?.data?.message ||
          "Unable to submit your application. Please try again.",
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <AppLayout activePage="Job Drives">
      <div className="student-job-details-page">
        <Link to="/student/job-drives" className="job-details-back-link">
          <ArrowLeft size={17} />
          Back to Job Drives
        </Link>

        {loading && (
          <div className="job-details-feedback">
            <div className="job-details-spinner" />
            <p>Loading job details...</p>
          </div>
        )}

        {!loading && error && (
          <div className="job-details-error">
            <h2>Unable to load job details</h2>
            <p>{error}</p>
            <Link to="/student/job-drives">Return to Job Drives</Link>
          </div>
        )}

        {!loading && !error && jobDrive && (
          <>
            {/* Job Overview */}
            <section className="job-details-hero">
              <div className="job-details-company-icon">
                <Building2 size={30} strokeWidth={1.5} />
              </div>

              <div className="job-details-hero-content">
                <span className="job-details-kicker">
                  PLACEMENT OPPORTUNITY
                </span>

                <h1>{jobDrive.jobTitle}</h1>

                <div className="job-details-company-name">
                  <Building2 size={16} />
                  <span>{jobDrive.company?.companyName || "Company"}</span>
                </div>

                {jobDrive.company?.industry && (
                  <p className="job-details-industry">
                    {jobDrive.company.industry}
                  </p>
                )}
              </div>

              <span className="job-details-type">
                {jobDrive.jobType?.replaceAll("-", " ") || "Job"}
              </span>
            </section>

            {/* Key Information */}
            <section className="job-details-info-grid">
              <article className="job-details-info-card">
                <div className="job-details-info-icon">
                  <MapPin size={19} />
                </div>
                <div>
                  <span>Location</span>
                  <strong>{jobDrive.location || "Not specified"}</strong>
                </div>
              </article>

              <article className="job-details-info-card">
                <div className="job-details-info-icon">
                  <IndianRupee size={19} />
                </div>
                <div>
                  <span>Salary</span>
                  <strong>{formatSalary(jobDrive.salary)}</strong>
                </div>
              </article>

              <article className="job-details-info-card">
                <div className="job-details-info-icon">
                  <CalendarDays size={19} />
                </div>
                <div>
                  <span>Application Deadline</span>
                  <strong>{formatDate(jobDrive.applicationDeadline)}</strong>
                </div>
              </article>

              <article className="job-details-info-card">
                <div className="job-details-info-icon">
                  <BriefcaseBusiness size={19} />
                </div>
                <div>
                  <span>Employment Type</span>
                  <strong>
                    {jobDrive.jobType?.replaceAll("-", " ") || "Not specified"}
                  </strong>
                </div>
              </article>
            </section>

            {/* Job Description */}
            <section className="job-details-content-card">
              <div className="job-details-section-heading">
                <div>
                  <span className="job-details-kicker">ABOUT THE ROLE</span>
                  <h2>Job Description</h2>
                </div>
              </div>

              <p className="job-details-description">
                {jobDrive.jobDescription ||
                  "No job description has been provided."}
              </p>
            </section>

            {/* Eligibility */}
            <section className="job-details-content-card">
              <div className="job-details-section-heading">
                <div>
                  <span className="job-details-kicker">CHECK YOUR PROFILE</span>
                  <h2>Eligibility Criteria</h2>
                </div>
              </div>

              {jobDrive.eligibility ? (
                <div className="job-eligibility-preview">
                  <div>
                    <span>Minimum CGPA</span>
                    <strong>
                      {jobDrive.eligibility.minimumCGPA ?? "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Maximum Backlogs</span>
                    <strong>
                      {jobDrive.eligibility.maximumBacklogs ?? "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Graduation Year</span>
                    <strong>
                      {jobDrive.eligibility.graduationYear ?? "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>Eligible Branches</span>
                    <strong>
                      {jobDrive.eligibility.eligibleBranches?.length
                        ? jobDrive.eligibility.eligibleBranches.join(", ")
                        : "All branches"}
                    </strong>
                  </div>

                  <div className="job-eligibility-skills">
                    <span>Required Skills</span>
                    <strong>
                      {jobDrive.eligibility.requiredSkills?.length
                        ? jobDrive.eligibility.requiredSkills.join(", ")
                        : "No specific skills listed"}
                    </strong>
                  </div>
                </div>
              ) : (
                <p>Eligibility criteria are not available.</p>
              )}
            </section>

            {/* Eligibility Check */}
            <section className="job-details-content-card eligibility-check-card">
              <div className="job-details-section-heading">
                <div>
                  <span className="job-details-kicker">
                    YOUR PLACEMENT READINESS
                  </span>
                  <h2>Check Your Eligibility</h2>
                </div>
              </div>

              <p className="eligibility-check-intro">
                Check your student profile against this company's placement
                requirements to see whether you qualify.
              </p>

              <button
                type="button"
                className="eligibility-check-button"
                onClick={handleCheckEligibility}
                disabled={eligibilityLoading}
              >
                {eligibilityLoading ? (
                  <>
                    <LoaderCircle
                      size={17}
                      className="eligibility-loading-icon"
                    />
                    Checking Eligibility...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={18} />
                    Check My Eligibility
                  </>
                )}
              </button>

              {eligibilityError && (
                <div className="eligibility-error-message">
                  {eligibilityError}
                </div>
              )}

              {eligibility && (
                <div className="eligibility-result">
                  <div
                    className={`eligibility-result-banner ${
                      eligibility.eligible ? "eligible" : "not-eligible"
                    }`}
                  >
                    <ShieldCheck size={25} />

                    <div>
                      <h3>
                        {eligibility.eligible
                          ? "Congratulations! You are eligible."
                          : "You are currently not eligible."}
                      </h3>

                      <p>
                        {eligibility.eligible
                          ? "You have satisfied all the placement requirements for this drive."
                          : "Review the failed criteria below and update your profile where necessary."}
                      </p>
                    </div>
                  </div>

                  <div className="eligibility-check-results">
                    {eligibility.checks.map((check, index) => (
                      <article
                        className="eligibility-check-item"
                        key={`${check.criterion}-${index}`}
                      >
                        <div className="eligibility-check-item-top">
                          <strong>{check.criterion}</strong>

                          <span
                            className={`eligibility-status ${
                              check.passed ? "passed" : "failed"
                            }`}
                          >
                            {check.passed ? "Passed" : "Not passed"}
                          </span>
                        </div>

                        <p>{check.message}</p>

                        <div className="eligibility-check-values">
                          <span>
                            Required:{" "}
                            {Array.isArray(check.required)
                              ? check.required.join(", ") || "All"
                              : (check.required ?? "Not specified")}
                          </span>

                          <span>
                            Your value:{" "}
                            {Array.isArray(check.actual)
                              ? check.actual.join(", ") || "Not provided"
                              : (check.actual ?? "Not provided")}
                          </span>
                        </div>

                        {check.missingSkills?.length > 0 && (
                          <p className="eligibility-missing-skills">
                            Missing skills: {check.missingSkills.join(", ")}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Job Application Section */}
            <section className="job-details-content-card job-application-card">
              <div className="job-details-section-heading">
                <div>
                  <span className="job-details-kicker">TAKE THE NEXT STEP</span>
                  <h2>Apply for This Position</h2>
                </div>
              </div>

              {!eligibility && (
                <div className="application-check-required">
                  <ShieldCheck size={22} />
                  <div>
                    <strong>Check your eligibility first</strong>
                    <p>
                      Complete the eligibility check above before submitting
                      your application.
                    </p>
                  </div>
                </div>
              )}

              {eligibility && !eligibility.eligible && (
                <div className="application-not-eligible">
                  <p>
                    You cannot apply for this position because you do not
                    currently meet all the eligibility requirements.
                  </p>
                </div>
              )}

              {eligibility?.eligible && (
                <form
                  onSubmit={handleApplyForJob}
                  className="job-application-form"
                >
                  <div className="application-ready-message">
                    <ShieldCheck size={20} />
                    <span>
                      You meet the eligibility requirements. You can proceed
                      with your application.
                    </span>
                  </div>

                  <div className="application-form-field">
                    <label htmlFor="cover-letter">
                      Cover Letter <span>(Optional)</span>
                    </label>

                    <textarea
                      id="cover-letter"
                      rows="6"
                      maxLength={2000}
                      placeholder="Introduce yourself and briefly explain why you are interested in this position..."
                      value={coverLetter}
                      onChange={(event) => setCoverLetter(event.target.value)}
                      disabled={applying || Boolean(applicationSuccess)}
                    />

                    <div className="application-character-count">
                      {coverLetter.length}/2000 characters
                    </div>
                  </div>

                  {applicationError && (
                    <div className="application-error-message">
                      {applicationError}
                    </div>
                  )}

                  {applicationSuccess && (
                    <div className="application-success-message">
                      <ShieldCheck size={20} />
                      <span>{applicationSuccess}</span>
                    </div>
                  )}

                  {!applicationSuccess && (
                    <button
                      type="submit"
                      className="job-application-submit-button"
                      disabled={applying}
                    >
                      {applying
                        ? "Submitting Application..."
                        : "Submit Application"}
                      {!applying && <ArrowUpRight size={17} />}
                    </button>
                  )}
                </form>
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
