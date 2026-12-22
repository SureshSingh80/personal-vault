import axios from "axios";

export const fetchFilteredVideo = async (filter = "latest") => {
  try {
    const { data } = await axios.get("/api/fetchFilteredVideo", {
      params: { filter },
    });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to filter videos.",
    };
  }
};