
import axios from "axios";

export const editAudio = async (id, title) => {
  try {
    if (!id || !title?.trim()) {
      return {
        success: false,
        error: "Please provide a valid audio ID and title.",
      };
    }

    const res = await axios.patch(`/api/editAudio/`, {
      _id: id,
      title: title.trim(),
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
        "Unable to update audio title.",
    };
  }
};
