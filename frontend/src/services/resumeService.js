import api from "./api";

// Upload or replace resume
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/resumes", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Get resume metadata
export const getResume = async () => {
  const response = await api.get("/resumes");
  return response.data;
};

// View resume PDF
export const viewResume = async () => {
  const response = await api.get("/resumes/view", {
    responseType: "blob",
  });

  return response.data;
};

// Download resume PDF
export const downloadResume = async () => {
  const response = await api.get("/resumes/download", {
    responseType: "blob",
  });

  return response.data;
};

// Delete resume
export const deleteResume = async () => {
  const response = await api.delete("/resumes");
  return response.data;
};
