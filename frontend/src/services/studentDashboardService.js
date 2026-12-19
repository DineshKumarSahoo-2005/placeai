import api from "./api";

// Fetch student profile and completion percentage
export const getDashboardProfile = async () => {
  const response = await api.get("/students/profile");
  return response.data.data;
};

// Fetch all published job drives
export const getDashboardJobDrives = async () => {
  const response = await api.get("/job-drives");
  return response.data.data;
};

// Fetch all applications of the logged-in student
export const getDashboardApplications = async () => {
  const response = await api.get("/applications/my-applications");
  return response.data.data;
};
