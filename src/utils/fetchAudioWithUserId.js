
import axios from "axios";

export const fetchAudioWithUserId = async () => {
  try {
    const res = await axios.get("/api/fetchAudio");

    return {
      success: true,
      data: res.data,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error.response?.data?.message ||
        "Unable to fetch audio files.",
    };
  }
};
