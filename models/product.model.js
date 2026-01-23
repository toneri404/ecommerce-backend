import mongoose from "mongoose";
import { trim } from "zod";
import { required } from "zod/mini";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true,"Product name is required"],
            trim: true,
        },
        price: {
            type: Number,
            required: [true,"Product price is required"],
            min:[0,"Price cannot be negative"],
        },
        description: {
            type: String, 
            trim: true,
        },
        category: {
            type: String,
            trim: true,
        },
        stock: {
            type: Number,
            default: 0,
            min: [0,"Stock cannot be negative"],
        },
        isAvailable: {
            type: Boolean,
            default: true,
        },
        ratings: [{
            type: Number,
            min: 0,
            max: 5,
        },
    ],
    imageUrl: {
        type: String,
        trim: true,
    },
    },
    {timestamps: true}
);

export default mongoose.model("Product", productSchema);