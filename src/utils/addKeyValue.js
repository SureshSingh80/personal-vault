import axios from "axios";

export async function addKeyValue(key,value,sheetSaveState,userCredentials){

     try {
        const res = await axios.post('/api/addkeyvalue', { key, value,sheetSaveState, userCredentials });
        return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in adding key value : ",error);    
        return {success:false,error:error?.response?.data?.message};
     }
}