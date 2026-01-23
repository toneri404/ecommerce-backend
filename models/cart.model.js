import mongoose from "mongoose";
import { required } from "zod/mini";

const cartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true,
                },
                quantity: {
                    type: Number,
                    default: 1,
                    min: [1,"Quantity must be at least 1"],
                },
                price: {
                    type: Number,
                    required: true,
                    min: [0,"Price cannot be negative"],
                },
            },
        ],
        totalPrice: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ["active","ordered","cancelled"],
            default: "active",
        },
    },
    {timeseries: true}
);

//pre-save middleware to auto-calculate totalPrice
cartSchema.pre("save",function (next){
    this.totalPrice = this.items.reduce(
        (acc,item) => acc + item.quantity * item.price,
        0
    );
    next();
});

const Cart = mongoose.model("Cart",cartSchema);

export default Cart;