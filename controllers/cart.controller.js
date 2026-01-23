import { z } from "zod";
import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";



//zod schema for validating cart data
const cartValidator = z.object({
    userId: z.string(),
    items: z
    .array(
        z.object({
            productId: z.string(),
            quantity: z.coerce.number().int().positive(),
        })
    )
    .min(1,"Cart must contain at least one item"),
});

//controller functions
//get all carts
export const getCarts = async (req, res) => {
  try {
    const carts = await Cart.find()
      .populate("userId")
      .populate("items.productId");
    res.status(200).json(carts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching carts", error });
  }
};

// Get single cart by ID
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id)
      .populate("userId")
      .populate("items.productId");

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error fetching cart", error });
  }
};

// Create new cart
export const createCart = async (req, res) => {
  try {
    const parsed = cartValidator.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const { userId, items } = parsed.data;

    // Calculate total price by fetching product prices
    let totalPrice = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      totalPrice += product.price * item.quantity;
    }

    const cart = new Cart({ userId, items, totalPrice });
    await cart.save();

    res.status(201).json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error creating cart", error });
  }
};

// Update cart by ID
export const updateCart = async (req, res) => {
  try {
    const parsed = cartValidator.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.errors });
    }

    const { userId, items } = parsed.data;

    // Recalculate total price
    let totalPrice = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product ${item.productId} not found` });
      }
      totalPrice += product.price * item.quantity;
    }

    const cart = await Cart.findByIdAndUpdate(
      req.params.id,
      { userId, items, totalPrice },
      { new: true }
    )
      .populate("userId")
      .populate("items.productId");

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: "Error updating cart", error });
  }
};

// Delete cart by ID
export const deleteCart = async (req, res) => {
  try {
    const cart = await Cart.findByIdAndDelete(req.params.id);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }
    res.status(200).json({ message: "Cart deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting cart", error });
  }
};

// Clear cart (empty items but keep cart record)
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(200).json({ message: "Cart cleared successfully", cart });
  } catch (error) {
    res.status(500).json({ message: "Error clearing cart", error });
  }
};
