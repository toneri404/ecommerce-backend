import Review from "../models/review.model.js";
import { z } from "zod";

const reviewValidator = z.object({
  productId: z.string().min(1, "productId is required"),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().optional(),
});

// Create review (auth required)
export const createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = reviewValidator.parse(req.body);

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating,
      comment,
    });

    res.status(201).json(review);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    // duplicate review (same user + product)
    if (error?.code === 11000) {
      return res.status(409).json({ message: "You already reviewed this product" });
    }
    res.status(500).json({ message: "Error creating review", error: error.message });
  }
};

// Get reviews by product (public)
export const getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({ product: productId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Error fetching reviews", error: error.message });
  }
};

// Delete review (owner or admin)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Review.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Review deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting review", error: error.message });
  }
};
