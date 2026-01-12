import axios from "axios";

export async function addImage(url,userCredentials){
    try {
        const res = await axios.post('/api/addImage', { url,userId: userCredentials._id });
        return {success:true,data:res.data};
    } catch (error) {
        console.log("Error in adding image : ",error);    
        return {success:false,error:error?.response?.data?.message};
    }
}