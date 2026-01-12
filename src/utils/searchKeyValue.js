import axios from "axios";

export async function searchKeyValue(userCredentials,searchItem){
    
    try {
        const res = await axios.get("/api/searchKeyValue",{params:{userCredentials: JSON.stringify(userCredentials),searchItem}});
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in searching key value in API: ",error);
        return {success:false,error:error?.response?.data?.message};
    }
}