import axios from "axios";

export async function editImage(id,description){
    try {
        const res = await axios.patch("/api/editImage", {_id:id,description});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in editing image: ",error);
        return {success:false,error:error?.response?.data?.message || "Error in editing image"};
    }
}