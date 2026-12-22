
import axios from "axios";

export const fetchFilteredAudio = async (filter = "latest") => {
  try {
    const { data } = await axios.get("/api/fetchFilteredAudio", {
      params: {
        filter,
      },
    });

    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.message ||
        "Unable to filter audio files.",
    };
  }
};
