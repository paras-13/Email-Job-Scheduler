import apiClient from "../axios";

export const uploadCsv = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post("/upload/csv", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    console.log(res);
    return res.data;
  };
  
