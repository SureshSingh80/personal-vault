import axios from "axios";

export async function fetchFilteredData(userCredentials, filter) {
 
  try {
    const res = await axios.get(`/api/fetchFilterData`, {
      params: {
        userCredentials: JSON.stringify(userCredentials),
        filter,
      },
    });
    return { success: true, data: res.data };
  } catch (error) {
    console.log("Error in fetching filtered data: ", error.message);
    return { success: false, error: error?.response?.data?.message };
  }
}
