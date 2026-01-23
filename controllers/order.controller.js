import Order from "../models/order.model.js";
import {z} from "zod";
import Product from "../models/product.model.js";

//zod schema for order data validation
const orderValidator = z.object({
    userId: z.string().min(1,"Uder id is required"),
    items: z
    .array(
        z.object({
            productId: z.string().min(1, "Product id is required"),
            quantity: z.number().int().positive("Quantity must be at least 1"),
            price: z.number().positive("Price must be positive"),
        })
    )
    .min(1,"Order must contain at least one item"),
    shippingAddress: z.string().min(5,"Shipping address too short"),
    paymentMethod: z.enum(["card","cash on delivery","paypal","bank transfer"]),
    paymentStatus: z.enum(["pending","paid","failed"]).optional(),
    orderStatus: z.enum(["processing","shipped","delivered","cancelled"]).optional(),
});

//controller functions
//get all orders
export const getOrders = async (req,res)=>{
    try{
        const orders = await Order.find().populate("userId").populate("items.productId");
        res.status(200).json(orders);
    }catch(error){
        res.status(500).json({message: "Error fetching orders",error});
    }
};

//Get single order by id
export const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId")
      .populate("items.productId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Error fetching order", error });
  }
};

// Create new order
export const createOrder = async (req, res) => {
  try {
    const parsed = orderValidator.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const order = new Order(parsed.data);
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Error creating order", error });
  }
};

// Update order by ID
export const updateOrder = async (req, res) => {
  try {
    const parsed = orderValidator.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const order = await Order.findByIdAndUpdate(req.params.id, parsed.data, { new: true })
      .populate("userId")
      .populate("items.productId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Error updating order", error });
  }
};

// Delete order by ID
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting order", error });
  }
};