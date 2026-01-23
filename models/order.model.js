import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: [1, "Quantity must be at least 1"] },
        price: { type: Number, required: true, min: [0, "Price cannot be negative"] },
      },
    ],
    totalAmount: { type: Number, default: 0 },
    shippingAddress: { type: String, required: true, trim: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    orderDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

orderSchema.pre("save", function (next) {
  this.totalAmount = this.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  next();
});

export default mongoose.model("Order", orderSchema);
