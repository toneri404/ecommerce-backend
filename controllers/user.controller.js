import User from "../models/user.model.js";
import {z} from "zod";

//define a zod schema for validationg incoming user data
const userValidator = z.object({
    name: z.string().min(2,"Name is too short."),
    email: z.string().email("Invalid email address."),
    age: z.number().int().positive("Age must be a positive integer."),
    password: z.string().min(4,"Password must be at leat 4 characters."),
    address: z.object({
        street: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
    }).optional(),
    role: z.enum(["user","admin"]).default("user"),
    isActive: z.boolean().default(true),
    hobbies: z.array(z.string()).optional(),
    posts: z.array(z.string()).optional(),
});

//get all users
export const getUsers = async (req,res)=>{
    try{
        const user = await User.find();
        res.status(200).json(users);
    }catch(error){
        res.status(500).json({message:"Error fetching users", error: error.message});
    }
};

//get a single user by id
export const getUser = async (req,res)=>{
    try{
        const userId = req.params.id;
        const user = await User.findById(userId);

        if(!user) return res.status(404).json({message: "User not found"});
        
        res.status(200).json(user);
    }catch(error){
        res.status(500).json({message: "Error featching user", error: error.message});
    }
};

//create a new user (with validation)
export const createUser = async (req, res) => {
  try {
    const parsedData = userValidator.parse(req.body);

    const newUser = await User.create(parsedData);
    res.status(201).json(newUser);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.errors });
    }
    res.status(500).json({ message: "Error creating user", error: error.message });
  }
};

//update existing user (with validation)

export const updateUser =  async (req,res)=>{
    try{
        const userId = req.params.id;
        const parsedData = userValidator.partial().partial().parse(req.body);

        const updatedUser = await User.findByIdAndUpdate(userId, parsedData,{new: true});
        if(!updatedUser) return res.status(404).json({message: "User not found"});
        res.status(200).json(updatedUser);
    }catch(error){
        if (error instanceof z.ZodError){
            return res.status(400).json({errors: error.errors});
        }
        res.status(500).json({message: "Error updating user", error: error.message});
    }
};

//Delete a user by id

export const deleteUser = async (req,res)=>{
    try{
        const userId = req.params.id;
        const deleteUser = await User.findByIdAndUpdate(userId);

        if(!deleteUser) return res.status(404).json({message:"User not found"});

        res.status(200).json({message: "User deleted successfully"});
    }catch(error){
        res.status(500).json({message: "Error deleting user", error: error.message});
    }
};