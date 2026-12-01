import {
  LayoutDashboard,
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  ChartColumnIncreasing,
  Settings,
  GraduationCap,
  UserRound,
  CalendarDays,
  ClipboardList,
  MessageSquare,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const roleNavigation = {
  admin: [
    {
      label: "WORKSPACE",
      items: [
        { name: "Overview", icon: LayoutDashboard, path: "/admin/dashboard" },
        { name: "Students", icon: Users, path: "/admin/students" },
        { name: "Companies", icon: Building2, path: "/admin/companies" },
        {
          name: "Job Drives",
          icon: BriefcaseBusiness,
          path: "/admin/job-drives",
        },
        {
          name: "Applications",
          icon: FileText,
          path: "/admin/applications",
        },
      ],
    },
    {
      label: "INSIGHTS",
      items: [
        {
          name: "Analytics",
          icon: ChartColumnIncreasing,
          path: "/admin/analytics",
        },
      ],
    },
  ],

  student: [
    {
      label: "MY CAREER",
      items: [
        {
          name: "Overview",
          icon: LayoutDashboard,
          path: "/student/dashboard",
        },
        {
          name: "My Profile",
          icon: UserRound,
          path: "/student/profile",
        },
        {
          name: "Job Drives",
          icon: BriefcaseBusiness,
          path: "/student/job-drives",
        },
        {
          name: "Applications",
          icon: FileText,
          path: "/student/applications",
        },
        {
          name: "Interviews",
          icon: CalendarDays,
          path: "/student/interviews",
        },
      ],
    },
  ],

  company: [
    {
      label: "RECRUITMENT",
      items: [
        {
          name: "Overview",
          icon: LayoutDashboard,
          path: "/company/dashboard",
        },
        {
          name: "Company Profile",
          icon: Building2,
          path: "/company/profile",
        },
        {
          name: "Job Drives",
          icon: BriefcaseBusiness,
          path: "/company/job-drives",
        },
        {
          name: "Applicants",
          icon: Users,
          path: "/company/applicants",
        },
      ],
    },
  ],

  interviewer: [
    {
      label: "INTERVIEW WORKSPACE",
      items: [
        {
          name: "Overview",
          icon: LayoutDashboard,
          path: "/interviewer/dashboard",
        },
        {
          name: "Interviews",
          icon: CalendarDays,
          path: "/interviewer/interviews",
        },
        {
          name: "Candidates",
          icon: Users,
          path: "/interviewer/candidates",
        },
        {
          name: "Feedback",
          icon: MessageSquare,
          path: "/interviewer/feedback",
        },
      ],
    },
  ],
};

export default function Sidebar({ activePage }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = user?.role;
  const navigation = roleNavigation[role] || [];

  const displayName = user?.name || "User";

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">
          <GraduationCap size={23} />
        </div>

        <div className="brand-info">
          <h1>PlaceAI</h1>
          <span>Placement portal</span>
        </div>
      </div>

      <div className="sidebar-navigation">
        {navigation.map((section) => (
          <div className="nav-section" key={section.label}>
            <p className="nav-section-label">{section.label}</p>

            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = item.name === activePage;

              return (
                <button
                  key={item.name}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  type="button"
                  onClick={() => navigate(item.path)}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button
          className="nav-item"
          type="button"
          onClick={() => navigate("/settings")}
        >
          <Settings size={18} strokeWidth={1.8} />
          <span>Settings</span>
        </button>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>{role || "Member"}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
