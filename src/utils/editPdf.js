import axios from "axios";

export async function editPdf(id,title){
    try {
        const res = await axios.patch("/api/editPdf", {_id:id,title});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in editing pdf: ",error);
        return {success:false,error:error?.response?.data?.message};
    }
}