import axios from "axios";

export async function deleteImage(id) {
  try {

    const res = await axios.delete("/api/deleteImage", {
      data: {
        _id: id
      }
    });

    return {
      success: true,
      data: res.data
    };

  } catch (error) {

    return {
      success: false,
      error:
        error?.response?.data?.message ||
        "Unable to delete your image"
    };

  }
}