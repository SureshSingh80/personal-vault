import axios from "axios";

export const fetchVideoWithUserId = async () => {
  try {
    const { data } = await axios.get("/api/fetchVideo");
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to fetch videos.",
    };
  }
};