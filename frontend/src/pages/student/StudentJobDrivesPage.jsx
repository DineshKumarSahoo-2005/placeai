import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import AppLayout from "../../components/layout/AppLayout";

import { getPublishedJobDrives } from "../../services/studentJobDriveService";

import "./student-job-drives.css";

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

const getDeadlineStatus = (date) => {
  if (!date) {
    return {
      label: "Date unavailable",
      type: "unknown",
    };
  }
  const deadline = new Date(date);
  if (Number.isNaN(deadline.getTime())) {
    return {
      label: "Date unavailable",
      type: "unknown",
    };
  }
  const now = new Date();

  // Compare calendar dates, not the current time of day.
  now.setHours(0, 0, 0, 0);
  deadline.setHours(0, 0, 0, 0);
  const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) {
    return {
      label: "Deadline passed",
      type: "closed",
    };
  }
  if (daysLeft <= 7) {
    return {
      label: "Closing soon",
      type: "urgent",
    };
  }
  return {
    label: "Open",
    type: "open",
  };
};

export default function StudentJobDrivesPage() {
  const [jobDrives, setJobDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobType, setSelectedJobType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");

  const uniqueCompanies = new Set(
    jobDrives.map((drive) => drive.company?._id).filter(Boolean),
  ).size;

  const uniqueJobTypes = new Set(
    jobDrives.map((drive) => drive.jobType).filter(Boolean),
  ).size;

  const jobTypes = [
    ...new Set(jobDrives.map((drive) => drive.jobType).filter(Boolean)),
  ];

  const locations = [
    ...new Set(
      jobDrives.map((drive) => drive.location?.trim()).filter(Boolean),
    ),
  ];

  const filteredJobDrives = jobDrives.filter((drive) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      drive.jobTitle?.toLowerCase().includes(search) ||
      drive.company?.companyName?.toLowerCase().includes(search) ||
      drive.location?.toLowerCase().includes(search);

    const matchesJobType =
      selectedJobType === "all" || drive.jobType === selectedJobType;

    const matchesLocation =
      selectedLocation === "all" || drive.location?.trim() === selectedLocation;

    return matchesSearch && matchesJobType && matchesLocation;
  });

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedJobType("all");
    setSelectedLocation("all");
  };

  useEffect(() => {
    const fetchJobDrives = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPublishedJobDrives();

        setJobDrives(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch job drives:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load placement opportunities.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJobDrives();
  }, []);

  return (
    <AppLayout activePage="Job Drives">
      <div className="student-job-drives-page">
        {/* Page Header */}
        <section className="job-drives-header">
          <div>
            <span className="job-drives-kicker">STUDENT PLACEMENT PORTAL</span>

            <h1>
              Find your next <span>opportunity.</span>
            </h1>

            <p>
              Explore placement drives, discover companies and take the next
              step in your career.
            </p>
          </div>

          <div className="job-drives-header-icon">
            <BriefcaseBusiness size={38} strokeWidth={1.4} />
          </div>
        </section>

        {/* Job Drive Statistics */}
        <section className="job-drive-stats">
          <article className="job-stat-card">
            <div className="job-stat-icon green">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <p>Open Drives</p>
              <h2>{jobDrives.length}</h2>
              <span>Published opportunities</span>
            </div>
          </article>

          <article className="job-stat-card">
            <div className="job-stat-icon blue">
              <Building2 size={20} />
            </div>

            <div>
              <p>Hiring Companies</p>
              <h2>{uniqueCompanies}</h2>
              <span>Companies recruiting</span>
            </div>
          </article>

          <article className="job-stat-card">
            <div className="job-stat-icon amber">
              <SlidersHorizontal size={20} />
            </div>

            <div>
              <p>Job Categories</p>
              <h2>{uniqueJobTypes}</h2>
              <span>Different job types</span>
            </div>
          </article>
        </section>

        {/* Search and Filters */}
        <section className="job-drive-filters">
          <div className="job-search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search job title, company or location..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="job-filter-group">
            <div className="job-filter-control">
              <label htmlFor="job-type-filter">Job Type</label>

              <select
                id="job-type-filter"
                value={selectedJobType}
                onChange={(event) => setSelectedJobType(event.target.value)}
              >
                <option value="all">All job types</option>

                {jobTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replaceAll("-", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div className="job-filter-control">
              <label htmlFor="job-location-filter">Location</label>

              <select
                id="job-location-filter"
                value={selectedLocation}
                onChange={(event) => setSelectedLocation(event.target.value)}
              >
                <option value="all">All locations</option>

                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="button"
            className="job-reset-button"
            onClick={resetFilters}
            disabled={
              !searchTerm &&
              selectedJobType === "all" &&
              selectedLocation === "all"
            }
          >
            Reset filters
          </button>
        </section>

        {/* Job Listings Section */}
        <section className="job-listings-section">
          <div className="job-listings-heading">
            <div>
              <span className="job-drives-kicker">EXPLORE OPPORTUNITIES</span>

              <h2>Available Placement Drives</h2>

              <p>
                Discover opportunities and find the right fit for your career.
              </p>
            </div>

            <span className="job-results-count">
              {filteredJobDrives.length} opportunities found
            </span>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="job-drives-feedback">
              <div className="job-drives-spinner" />
              <p>Finding placement opportunities...</p>
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="job-drives-error">
              <p>{error}</p>
              <button type="button" onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredJobDrives.length === 0 && (
            <div className="job-drives-empty">
              <BriefcaseBusiness size={32} />

              <h3>
                {jobDrives.length === 0
                  ? "No placement drives available"
                  : "No matching opportunities found"}
              </h3>

              <p>
                {jobDrives.length === 0
                  ? "Published placement drives will appear here when companies start recruiting."
                  : "Try changing your search term or filters to find more opportunities."}
              </p>
            </div>
          )}

          {/* Job Cards */}
          {!loading && !error && filteredJobDrives.length > 0 && (
            <div className="job-drive-cards">
              {filteredJobDrives.map((drive) => (
                <article className="job-drive-card" key={drive._id}>
                  <div className="job-card-top">
                    <div className="job-card-company">
                      <div className="job-card-company-icon">
                        <Building2 size={22} />
                      </div>

                      <div>
                        <h3>{drive.company?.companyName || "Company"}</h3>

                        <p>
                          {drive.company?.industry || "Industry not specified"}
                        </p>
                      </div>
                    </div>

                    <span className="job-card-type">
                      {drive.jobType?.replaceAll("-", " ") || "Job"}
                    </span>
                  </div>

                  <div className="job-card-body">
                    <h2>{drive.jobTitle}</h2>

                    <div className="job-card-meta">
                      <span>
                        <MapPin size={14} />
                        {drive.location || "Location not specified"}
                      </span>

                      {drive.salary && (
                        <span>
                          <BriefcaseBusiness size={14} />
                          {drive.salary}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="job-card-footer">
                    <div className="job-card-deadline-info">
                      <span className="job-card-deadline">
                        <CalendarDays size={15} />
                        Deadline: {formatDate(drive.applicationDeadline)}
                      </span>

                      <span
                        className={`deadline-status deadline-${
                          getDeadlineStatus(drive.applicationDeadline).type
                        }`}
                      >
                        {getDeadlineStatus(drive.applicationDeadline).label}
                      </span>
                    </div>

                    <Link
                      to={`/student/job-drives/${drive._id}`}
                      className="job-card-view-button"
                    >
                      View Details <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
