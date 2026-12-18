import axios from "axios";

export async function deleteAllKeyValue(userCredentials) {
   try {
       const res = await axios.delete("/api/delete-all-key-value");
       return { success: true, data: res.data };
   } catch (error) {
       console.error("Error deleting all key-value pairs: ", error);
       return { success: false, error: error?.response?.data?.message || "Error deleting all key-value pairs" };
   }

}