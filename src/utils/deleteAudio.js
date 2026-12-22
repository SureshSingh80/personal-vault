
import axios from "axios";

export const deleteAudio = async (id) => {
  try {
    if (!id) {
      return {
        success: false,
        error: "Audio ID is required.",
      };
    }

    const res = await axios.delete("/api/deleteAudio",{
      data:{
        _id: id
      }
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
        "Unable to delete audio.",
    };
  }
};
