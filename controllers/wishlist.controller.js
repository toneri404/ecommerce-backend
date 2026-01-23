import Wishlist from "../models/wishlist.model.js";
import { z } from "zod";

const productIdValidator = z.object({
  productId: z.string().min(1, "productId is required"),
});

// Get my wishlist (auth required)
export const getMyWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate("products");
    res.status(200).json(wishlist || { user: req.user._id, products: [] });
  } catch (error) {
    res.status(500).json({ message: "Error fetching wishlist", error: error.message });
  }
};

// Add to wishlist (auth required)
export const addToWishlist = async (req, res) => {
  try {
    const { productId } = productIdValidator.parse(req.body);

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { products: productId } },
      { new: true, upsert: true }
    ).populate("products");

    res.status(200).json(wishlist);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Error adding to wishlist", error: error.message });
  }
};

// Remove from wishlist (auth required)
export const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = productIdValidator.parse(req.body);

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } },
      { new: true }
    ).populate("products");

    res.status(200).json(wishlist || { user: req.user._id, products: [] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Error removing from wishlist", error: error.message });
  }
};
