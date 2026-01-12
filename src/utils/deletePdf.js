import axios from "axios";

export async function deletePdf(userCredentials,id,publicId){
     try {
        const res = await axios.delete("/api/deletePdf", {data:{userId:userCredentials._id,_id:id,publicId}});
        return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in deleting pdf: ",error);
        return {success:false,error:error?.response?.data?.message};
     }
}