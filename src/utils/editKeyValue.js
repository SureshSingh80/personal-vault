import axios from "axios";

export async function editKeyValue(keyValueToEdit,sheetSaveState, userCredentials) {
  try {
    const res = await axios.post("/api/editKeyValue", {
      newKey: keyValueToEdit.key,
      newValue: keyValueToEdit.value,
      sheetSaveState,
      userCredentials,
      _id: keyValueToEdit._id,
    });
    return { success: true, data: res.data };
  } catch (error) {
    console.log("Error in adding key value in API: ", error);
    return { success: false, error: error?.response?.data?.message };
  }
}
