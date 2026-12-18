import axios from "axios";

export async function fetchFilteredPdf(filter) {
    try {
        const res = await axios.get("/api/fetchFilteredPdf",{params:{filterData:filter}});
        return {success:true,data:res.data};
    } catch (error) {
       console.log("Error in fetching filtered pdfs: ",error);
       return {success:false,error:error?.response?.data?.message || "Error in Filtering PDF"};
    }
}