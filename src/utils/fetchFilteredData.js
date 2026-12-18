import axios from "axios";

export async function fetchFilteredData(filter) {
 
  try {
    const res = await axios.get(`/api/fetchFilterKeyValue`, {
      params: {
        filter,
      },
    });
    return { success: true, data: res.data };
  } catch (error) {
    console.log("Error in fetching filtered data: ", error.message);
    return { success: false, error: error?.response?.data?.message || "Error in fetching filtered data" };
  }
}
