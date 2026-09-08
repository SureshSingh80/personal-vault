import axios from "axios";

export async function askAI(message) {
    try {
        const res =  await axios.post('/api/aiAssistance',{message});
        return {success:true,data:res.data};
        
    } catch (error) {
        console.log("Error in asking AI : ",error);
        return {success:false,error:error.message};
    }
}