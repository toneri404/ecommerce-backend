import User from "../models/user.model.js";
import { z } from "zod";
import jwt from "jsonwebtoken";

//define a zod schema for validationg incoming user data
const userValidator = z.object({
  name: z.string().min(2, "Name is too short."),
  email: z.string().email("Invalid email address."),
  age: z.coerce.number().int().positive("Age must be a positive integer."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  address: z
    .object({
      street: z.string().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
    })
    .optional(),
  role: z.enum(["user", "admin"]).default("user"),
  isActive: z.boolean().default(true),
  hobbies: z.array(z.string()).optional(),
  posts: z.array(z.string()).optional(),
});

//get all users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
};
//get a single user by id
export const getUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Error featching user", error: error.message });
  }
};

//create a new user (with validation)
export const createUser = async (req, res) => {
  try {
    const parsedData = userValidator.parse(req.body);

    const newUser = await User.create(parsedData);
    const userObj = newUser.toObject();
    delete userObj.password;

    res.status(201).json(userObj);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    // handle duplicate email nicely
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: "Error creating user", error: error.message });
  }
};

//update existing user (with validation)

export const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // don't force password on update unless provided
    const updateValidator = userValidator.omit({ password: true }).partial();
    const parsedData = updateValidator.parse(req.body);

    const updatedUser = await User.findByIdAndUpdate(userId, parsedData, {
      new: true,
    }).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json(updatedUser);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Error updating user", error: error.message });
  }
};

//Delete a user by id

export const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error: error.message });
  }
};

//login user
const loginValidator = z.object({
  email: z.string().email("Invalid email address."),
  password: z.string().min(1, "Password is required."),
});

export const loginUser = async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET is not set in .env" });
    }

    const { email, password } = loginValidator.parse(req.body);

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({ token, user: userObj });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};
