import axios from "axios";

export async function deleteKeyValue(keyValueToDelete,sheetDeleteState){
    try {
        
         const res = await axios.delete("/api/deleteKeyValue", {
        data: { _id: keyValueToDelete._id,sheetDeleteState },
       });
       return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in deleting key value in API: ",error);
        return {success:false,error:error?.response?.data?.message};
    }
}