import mongoose, { mongo }  from "mongoose";
import { required } from "zod/mini";

const orderSchema = new mongoose.Schema({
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
          quantity :{
            type: Number,
            required: true,
            min:[1,"Quantity must be at least 1"],
          },
          price: {
            type: Number,
            required: true,
            min: [0,"Price cnnot be negative"],
          },
        },
    ],
    totalAmount: {
        type: Number,
        default: 0,
    },
    ShippingAddress: {
        type: String,
        required: true,
        trim: true,
    },
    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending",
    },
    orderDate:{
        type: Date,
        default: Date.now,
    },
},
{timestamps: true}
);

//pre-save middleware to calculate taltal-Amount
orderSchema.pre("save",function(next){
    this.totalAmount = this.items.reduce(
        (acc,item)=> acc + item.quantity * item.price,
        0
    );
    next();
});

const Order = mongoose.model("Order", orderSchema);

export default Order;