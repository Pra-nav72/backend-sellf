import mongoose from "mongoose"
import { User } from "./user.model";

const subcriptionSchema = new mongoose.Schema({

    // User who is 'subscribing'
    subscriber:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    
    channel:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {timestamps: true})

subcriptionSchema.index({subscriber: 1, channel: 1}, {unique: true})

export const Subscription = mongoose.model("Subscription", subcriptionSchema);