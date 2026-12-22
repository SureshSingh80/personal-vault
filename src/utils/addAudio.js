
import axios from "axios";

export const addAudio = async (audioUrl) => {
  try {
    if (!audioUrl) {
      return {
        success: false,
        error: "Audio URL is required.",
      };
    }

    const res = await axios.post("/api/addAudio", {
      audioUrl,
    });

    return {
      success: true,
      data: res.data,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.message ||
        "Unable to upload audio.",
    };
  }
};
