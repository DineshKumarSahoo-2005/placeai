import api from "./api";

// Fetch all published job drives
export const getPublishedJobDrives = async () => {
  const response = await api.get("/job-drives");
  return response.data.data;
};

// Fetch details of a specific published job drive
export const getPublishedJobDriveById = async (driveId) => {
  const response = await api.get(`/job-drives/${driveId}`);
  return response.data.data;
};

// Check student eligibility for a specific job drive
export const checkJobDriveEligibility = async (driveId) => {
  const response = await api.get(`/job-drives/${driveId}/eligibility`);

  return response.data.data;
};

// Submit an application for a job drive
export const applyForJobDrive = async (driveId, coverLetter = "") => {
  const response = await api.post(`/applications/${driveId}`, {
    coverLetter,
  });

  return response.data.data;
};
