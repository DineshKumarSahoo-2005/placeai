import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import StudentDashboardPage from "./pages/student/StudentDashboardPage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Admin Dashboard */}
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route
  path="/student/dashboard"
  element={<StudentDashboardPage />}
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
