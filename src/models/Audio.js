
import { models, model, Schema } from "mongoose";

const audioSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "Users",
        required: true,
    },
    audioUrl: {
        type: String,
        required: true,
    },
    publicId: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        trim: true,
        maxlength: 200,
        default:"Untitled Audio",
    },
    format: {
        type: String,
        required: true,
    },
    size: {
        type: Number,
        required: true,
    },
    duration: {
        type: Number,
        default: 0,
        min:0
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

audioSchema.index({ userId: 1, createdAt: -1 });

const Audio = models.Audio || model("Audio", audioSchema);

export default Audio;
