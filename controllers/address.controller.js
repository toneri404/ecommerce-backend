import Address from "../models/address.model.js";
import { z } from "zod";

const addressValidator = z.object({
  street: z.string().min(1, "street is required"),
  city: z.string().min(1, "city is required"),
  country: z.string().min(1, "country is required"),
  phone: z.string().min(5, "phone is required"),
});

// Create address (auth required)
export const createAddress = async (req, res) => {
  try {
    const data = addressValidator.parse(req.body);

    const address = await Address.create({
      user: req.user._id,
      ...data,
    });

    res.status(201).json(address);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Error creating address", error: error.message });
  }
};

// Get my addresses (auth required)
export const getMyAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(addresses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching addresses", error: error.message });
  }
};

// Delete address (auth required)
export const deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!address) return res.status(404).json({ message: "Address not found" });
    res.status(200).json({ message: "Address deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting address", error: error.message });
  }
};
