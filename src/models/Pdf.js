import {models,model,Schema} from 'mongoose'
const pdfSchema = new Schema({
    userId: {
       type:Schema.Types.ObjectId,
         ref: "Users",
            required: true
    },
    pdfUrl:{
        type:String,
        required:true
    },
    title:{
        type:String,
        required:false
    },
    createdAt:{
        type:Date,
        default:Date.now
    }
});
pdfSchema.index({
    userId: 1,
    createdAt: -1
});

const Pdf = models.Pdf || model("Pdf",pdfSchema);
export default Pdf;