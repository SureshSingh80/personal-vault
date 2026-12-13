import axios from "axios";

export async function createNewUser(){
    
    try {
        const res = await axios.post("/api/create-user"); 
        return {success:true,data:res.data};
    } catch (error) {
        // console.log("Error in creating or fetching user",error);
        return {success:false,error:error?.response?.data?.message};
    }
}