import axios from "axios";

export const searchVideo = async (searchTerm = "") => {
  try {
    const { data } = await axios.get("/api/searchVideo", {
      params: { search: searchTerm.trim() },
    });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to search videos.",
    };
  }
};