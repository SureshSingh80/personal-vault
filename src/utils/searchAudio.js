
import axios from "axios";

export const searchAudio = async (searchTerm = "") => {
  try {
    const { data } = await axios.get("/api/searchAudio", {
      params: {
        search: searchTerm.trim(),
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
        "Unable to search audio files.",
    };
  }
};
