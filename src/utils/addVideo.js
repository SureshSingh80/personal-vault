import axios from "axios";

export const addVideo = async (url) => {
  try {
    const { data } = await axios.post("/api/addVideo", { videoUrl: url });
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to add video.",
    };
  }
};