
import { models, model, Schema } from "mongoose";

const videoSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "Users",
        required: true,
    },
    videoUrl: {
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
        default:"Untitled Video",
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
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

videoSchema.index({ userId: 1, createdAt: -1 });

const Video = models.Video || model("Video", videoSchema);

export default Video;
