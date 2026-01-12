import axios from "axios";

export async function editImage(userCredentials,id,description){
    try {
        const res = await axios.put("/api/editImage", {userId:userCredentials._id,_id:id,description});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in editing image: ",error);
        return {success:false,error:error?.response?.data?.message};
    }
}