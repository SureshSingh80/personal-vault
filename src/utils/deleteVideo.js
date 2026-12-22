import axios from "axios";

export const deleteVideo = async (id) => {
  try {
    const { data } = await axios.delete("/api/deleteVideo", {
      data: { _id: id },
    });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to delete video.",
    };
  }
};