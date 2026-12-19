import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleUserRound,
  Clock3,
  FileText,
  GraduationCap,
  MapPin,
  Send,
  Sparkles,
  Target,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";

import {
  getDashboardProfile,
  getDashboardJobDrives,
  getDashboardApplications,
} from "../../services/studentDashboardService";

import "./student-dashboard.css";

const formatDate = (date) => {
  if (!date) return "Not specified";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }
  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getDeadlineInfo = (deadline) => {
  if (!deadline) {
    return {
      label: "Date unavailable",
      urgency: "normal",
      remaining: null,
    };
  }
  const deadlineDate = new Date(deadline);
  if (Number.isNaN(deadlineDate.getTime())) {
    return {
      label: "Date unavailable",
      urgency: "normal",
      remaining: null,
    };
  }
  const now = new Date();
  // Compare calendar days, not exact hours.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const closingDay = new Date(
    deadlineDate.getFullYear(),
    deadlineDate.getMonth(),
    deadlineDate.getDate(),
  );

  const remaining = Math.ceil((closingDay - today) / (1000 * 60 * 60 * 24));

  if (remaining < 0) {
    return {
      label: "Deadline passed",
      urgency: "expired",
      remaining,
    };
  }

  if (remaining === 0) {
    return {
      label: "Closes today",
      urgency: "urgent",
      remaining,
    };
  }

  if (remaining === 1) {
    return {
      label: "Closes tomorrow",
      urgency: "urgent",
      remaining,
    };
  }

  if (remaining <= 3) {
    return {
      label: `${remaining} days left`,
      urgency: "urgent",
      remaining,
    };
  }

  if (remaining <= 7) {
    return {
      label: `${remaining} days left`,
      urgency: "soon",
      remaining,
    };
  }

  return {
    label: `${remaining} days left`,
    urgency: "normal",
    remaining,
  };
};

const getApplicationStatus = (status) => {
  const statusMap = {
    applied: {
      label: "Applied",
      className: "applied",
    },
    "under-review": {
      label: "Under Review",
      className: "under-review",
    },
    shortlisted: {
      label: "Shortlisted",
      className: "shortlisted",
    },
    selected: {
      label: "Selected",
      className: "selected",
    },
    rejected: {
      label: "Not Selected",
      className: "rejected",
    },
    withdrawn: {
      label: "Withdrawn",
      className: "withdrawn",
    },
  };

  return (
    statusMap[status] || {
      label: "Unknown",
      className: "unknown",
    }
  );
};

export default function StudentDashboardPage() {
  const { user } = useAuth();

  const [dashboardData, setDashboardData] = useState({
    profile: null,
    completionPercentage: 0,
    jobDrives: [],
    applications: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = new Date();

  const greeting = useMemo(() => {
    const hour = today.getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const formattedToday = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileResult, drivesResult, applicationsResult] =
          await Promise.all([
            getDashboardProfile(),
            getDashboardJobDrives(),
            getDashboardApplications(),
          ]);

        setDashboardData({
          profile: profileResult.profile,
          completionPercentage: profileResult.completionPercentage,
          jobDrives: Array.isArray(drivesResult) ? drivesResult : [],
          applications: Array.isArray(applicationsResult)
            ? applicationsResult
            : [],
        });
      } catch (err) {
        console.error("Dashboard data fetching failed:", err);

        setError(
          err.response?.data?.message ||
            "We couldn't load your dashboard. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const shortlistedCount = dashboardData.applications.filter(
    (application) => application.status === "shortlisted",
  ).length;

  const recentApplications = dashboardData.applications.slice(0, 4);

  const availableDrives = dashboardData.jobDrives.slice(0, 3);

  const upcomingDeadlines = useMemo(() => {
    const appliedDriveIds = new Set(
      dashboardData.applications
        .filter((application) => application.status !== "withdrawn")
        .map((application) => String(application.jobDrive?._id)),
    );

    return dashboardData.jobDrives
      .filter((drive) => {
        const deadlineInfo = getDeadlineInfo(drive.applicationDeadline);

        return (
          deadlineInfo.remaining !== null &&
          deadlineInfo.remaining >= 0 &&
          !appliedDriveIds.has(String(drive._id))
        );
      })
      .sort(
        (a, b) =>
          new Date(a.applicationDeadline) - new Date(b.applicationDeadline),
      )
      .slice(0, 4);
  }, [dashboardData.jobDrives, dashboardData.applications]);

  const profileCompletion = Math.min(
    100,
    Math.max(0, Number(dashboardData.completionPercentage) || 0),
  );

  return (
    <AppLayout activePage="Overview">
      <div className="student-dashboard">
        {/* Welcome Hero */}
        <section className="student-hero">
          <div className="student-hero-content">
            <div className="hero-date">
              <CalendarDays size={14} />
              <span>{formattedToday}</span>
            </div>

            <p className="hero-greeting">
              {greeting}, {user?.name?.split(" ")[0] || "Student"}!
            </p>

            <h1>
              Your next chapter
              <br />
              <span>starts here.</span>
            </h1>

            <p className="hero-description">
              Discover opportunities, track your applications and take confident
              steps towards your career.
            </p>

            <div className="hero-actions">
              <Link to="/student/job-drives" className="hero-primary-button">
                Explore opportunities
                <ArrowUpRight size={17} />
              </Link>

              <Link to="/student/profile" className="hero-secondary-button">
                My profile
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <div className="hero-illustration">
              <GraduationCap size={92} strokeWidth={1.1} />
            </div>

            <div className="hero-floating-note">
              <Sparkles size={17} />
              <span>Build your future</span>
            </div>

            <div className="hero-floating-check">
              <CheckCircle2 size={21} />
            </div>
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="dashboard-feedback">
            <div className="dashboard-spinner" />
            <p>Preparing your placement workspace...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>
              Reload dashboard
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Placement Summary */}
            <section className="placement-summary">
              <div className="dashboard-section-heading">
                <div>
                  <span className="section-kicker">YOUR PROGRESS</span>
                  <h2>Placement at a glance</h2>
                </div>

                <span className="summary-period">Academic year 2026–27</span>
              </div>

              <div className="summary-grid">
                <article className="summary-item">
                  <div className="summary-icon green">
                    <BriefcaseBusiness size={19} />
                  </div>

                  <div>
                    <p>Available drives</p>
                    <strong>{dashboardData.jobDrives.length}</strong>
                    <span>Published opportunities</span>
                  </div>
                </article>

                <article className="summary-item">
                  <div className="summary-icon blue">
                    <Send size={19} />
                  </div>

                  <div>
                    <p>Applications</p>
                    <strong>{dashboardData.applications.length}</strong>
                    <span>Submitted so far</span>
                  </div>
                </article>

                <article className="summary-item">
                  <div className="summary-icon amber">
                    <Target size={19} />
                  </div>

                  <div>
                    <p>Shortlisted</p>
                    <strong>{shortlistedCount}</strong>
                    <span>Selection progress</span>
                  </div>
                </article>
              </div>
            </section>

            {/* Main Dashboard Grid */}
            <div className="student-dashboard-grid">
              {/* Opportunities */}
              <section className="dashboard-panel opportunities-panel">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="section-kicker">TAKE THE NEXT STEP</span>
                    <h2>Opportunities for you</h2>
                    <p>Explore the latest published placement drives.</p>
                  </div>

                  <Link to="/student/job-drives" className="section-link">
                    View all <ArrowRight size={15} />
                  </Link>
                </div>

                {availableDrives.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <BriefcaseBusiness size={25} />
                    <h3>No opportunities available</h3>
                    <p>Published placement drives will appear here.</p>
                  </div>
                ) : (
                  <div className="dashboard-drive-list">
                    {availableDrives.map((drive) => (
                      <article className="dashboard-drive" key={drive._id}>
                        <div className="drive-company-mark">
                          <BriefcaseBusiness size={21} />
                        </div>

                        <div className="drive-information">
                          <h3>{drive.jobTitle}</h3>

                          <p>{drive.company?.companyName || "Company"}</p>

                          <div className="drive-meta">
                            <span>
                              <MapPin size={13} />
                              {drive.location || "Location not specified"}
                            </span>

                            <span>{drive.jobType || "Job opportunity"}</span>
                          </div>
                        </div>

                        <div className="drive-deadline">
                          <span>Apply before</span>
                          <strong>
                            {formatDate(drive.applicationDeadline)}
                          </strong>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Upcoming Deadlines */}
              <section className="dashboard-panel deadlines-panel">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="section-kicker">DON'T MISS OUT</span>
                    <h2>Upcoming deadlines</h2>
                    <p>Keep an eye on opportunities closing soon.</p>
                  </div>

                  <Link to="/student/job-drives" className="section-link">
                    Explore drives <ArrowRight size={15} />
                  </Link>
                </div>

                {upcomingDeadlines.length === 0 ? (
                  <div className="dashboard-empty-state">
                    <CalendarDays size={25} />
                    <h3>You're all caught up!</h3>
                    <p>
                      No new application deadlines need your attention right
                      now. Check back for newly published opportunities.
                    </p>
                  </div>
                ) : (
                  <div className="deadline-list">
                    {upcomingDeadlines.map((drive) => {
                      const deadlineInfo = getDeadlineInfo(
                        drive.applicationDeadline,
                      );

                      return (
                        <article className="deadline-item" key={drive._id}>
                          <div className="deadline-company-icon">
                            <CalendarDays size={19} />
                          </div>

                          <div className="deadline-information">
                            <h3>{drive.jobTitle}</h3>

                            <p>{drive.company?.companyName || "Company"}</p>

                            <span className="deadline-date">
                              <Clock3 size={13} />
                              {formatDate(drive.applicationDeadline)}
                            </span>
                          </div>

                          <div className="deadline-action">
                            <span
                              className={`deadline-badge deadline-${deadlineInfo.urgency}`}
                            >
                              {deadlineInfo.label}
                            </span>

                            <Link
                              to="/student/job-drives"
                              aria-label={`Explore ${drive.jobTitle} opportunity`}
                            >
                              <ArrowUpRight size={17} />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Profile Readiness */}
              <aside className="dashboard-panel profile-panel">
                <div className="profile-panel-heading">
                  <div className="profile-heading-icon">
                    <CircleUserRound size={21} />
                  </div>

                  <div>
                    <span className="section-kicker">YOUR PROFILE</span>
                    <h2>Career readiness</h2>
                  </div>
                </div>

                <div className="profile-score">
                  <strong>{profileCompletion}%</strong>
                  <span>Completed</span>
                </div>

                <div
                  className="readiness-track"
                  role="progressbar"
                  aria-label="Profile completion"
                  aria-valuenow={profileCompletion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="readiness-fill"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>

                <p className="readiness-message">
                  {profileCompletion === 100
                    ? "Your profile is complete. You're ready to explore opportunities."
                    : "Complete your profile to make the most of placement opportunities."}
                </p>

                <Link to="/student/profile" className="profile-action">
                  {profileCompletion === 100
                    ? "Review your profile"
                    : "Complete your profile"}
                  <ArrowRight size={16} />
                </Link>

                <div className="profile-panel-footer">
                  <CheckCircle2 size={16} />
                  <span>Your profile progress is saved.</span>
                </div>
              </aside>

              {/* Recent Applications */}
              <section className="dashboard-panel applications-panel">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="section-kicker">APPLICATION TRACKER</span>
                    <h2>Recent applications</h2>
                  </div>

                  <Link to="/student/applications" className="section-link">
                    View all <ArrowRight size={15} />
                  </Link>
                </div>

                {recentApplications.length === 0 ? (
                  <div className="dashboard-empty-state compact-empty">
                    <FileText size={24} />
                    <h3>Your journey starts with an application</h3>
                    <p>
                      Once you apply to a placement drive, you can track its
                      progress here.
                    </p>

                    <Link to="/student/job-drives">
                      Find your first opportunity
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="dashboard-application-list">
                    {recentApplications.map((application) => (
                      <article
                        className="dashboard-application"
                        key={application._id}
                      >
                        <div className="application-company-icon">
                          <FileText size={18} />
                        </div>

                        <div className="application-information">
                          <h3>
                            {application.jobDrive?.jobTitle ||
                              "Job opportunity"}
                          </h3>

                          <p>
                            {application.jobDrive?.company?.companyName ||
                              "Company"}
                          </p>

                          <span className="application-date">
                            <CalendarDays size={13} />
                            Applied on {formatDate(application.appliedAt)}
                          </span>
                        </div>

                        {(() => {
                          const status = getApplicationStatus(
                            application.status,
                          );

                          return (
                            <span
                              className={`application-status status-${status.className}`}
                            >
                              {status.label}
                            </span>
                          );
                        })()}
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Placement Tips */}
              <aside className="career-tip-panel">
                <div className="career-tip-icon">
                  <Sparkles size={20} />
                </div>

                <span className="section-kicker">A LITTLE CAREER ADVICE</span>

                <h2>Small steps. Big opportunities.</h2>

                <p>
                  Keep your resume updated, practise coding regularly and stay
                  prepared for the next opportunity.
                </p>

                <Link to="/student/profile">
                  Review your profile
                  <ArrowRight size={15} />
                </Link>
              </aside>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
