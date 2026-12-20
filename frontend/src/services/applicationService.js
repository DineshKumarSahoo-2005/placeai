import api from "./api";

// Fetch all applications of the logged-in student
export const getMyApplications = async () => {
  const response = await api.get("/applications/my-applications");

  return response.data.data;
};

// Fetch one application by its ID
export const getApplicationById = async (applicationId) => {
  const response = await api.get(`/applications/${applicationId}`);

  return response.data.data;
};

// Withdraw an application
export const withdrawApplication = async (applicationId) => {
  const response = await api.patch(`/applications/${applicationId}/withdraw`);

  return response.data.data;
};
