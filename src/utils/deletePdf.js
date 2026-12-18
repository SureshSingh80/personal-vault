import axios from "axios";

      export async function deletePdf(id){
     try {
        const res = await axios.delete("/api/deletePdf", {data:{_id:id}});
        return {success:true,data:res.data};
     } catch (error) {
        console.log("Error in deleting pdf: ",error);
        return {success:false,error:error?.response?.data?.message || error?.message || "Error in Deleting pdf"};
     }
}