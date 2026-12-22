import axios from "axios";

export const editVideo = async (id, title) => {
  try {
    const { data } = await axios.patch("/api/editVideo", {
      _id: id,
      title: title.trim(),
    });

    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || "Unable to edit video.",
    };
  }
};