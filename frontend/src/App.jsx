import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import StudentDashboardPage from "./pages/student/StudentDashboardPage";
import StudentProfile from "./pages/student/StudentProfile";
import CompanyDashboardPage from "./pages/company/CompanyDashboardPage";
import InterviewerDashboardPage from "./pages/interviewer/InterviewerDashboardPage";
import StudentJobDrivesPage from "./pages/student/StudentJobDrivesPage";
import StudentJobDriveDetailsPage from "./pages/student/StudentJobDriveDetailsPage";
import StudentApplicationsPage from "./pages/student/StudentApplicationsPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          </Route>

          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route
              path="/student/dashboard"
              element={<StudentDashboardPage />}
            />

            <Route path="/student/profile" element={<StudentProfile />} />
            <Route
              path="/student/job-drives"
              element={<StudentJobDrivesPage />}
            />
            <Route
              path="/student/job-drives/:id"
              element={<StudentJobDriveDetailsPage />}
            />
            <Route
              path="/student/applications"
              element={<StudentApplicationsPage />}
            />
          </Route>

          {/* Company Routes */}
          <Route element={<ProtectedRoute allowedRoles={["company"]} />}>
            <Route
              path="/company/dashboard"
              element={<CompanyDashboardPage />}
            />
          </Route>

          {/* Interviewer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["interviewer"]} />}>
            <Route
              path="/interviewer/dashboard"
              element={<InterviewerDashboardPage />}
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
