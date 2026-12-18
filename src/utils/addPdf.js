import axios from "axios";

export async function addPdf(url){
    try {
        const res = await axios.post('/api/addPdf', { url});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in adding pdf : ",error);
        return {success:false,error:error?.response?.data?.message || "Error in adding pdf"};
    }
}
