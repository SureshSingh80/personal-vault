import axios from "axios";

export async function editPdf(userCredentials,id,title){
    try {
        const res = await axios.put("/api/editPdf", {userId:userCredentials._id,_id:id,title});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in editing pdf: ",error);
        return {success:false,error:error?.response?.data?.message};
    }
}