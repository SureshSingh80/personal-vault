import axios from "axios";

export async function searchKeyValue(searchItem){
    
    try {
        const res = await axios.get("/api/searchKeyValue",{params:{searchItem}});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in searching key value in API: ",error);
        return {success:false,error:error?.response?.data?.message || "Error in searching key value in API"};
    }
}