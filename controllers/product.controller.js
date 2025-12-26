import Product from "../models/product.model.js";
import {optional, z} from "zod";

//zod schema for validation
const productValidator = z.object({
    name: z.string().min(2,"Product name is too short"),
    price: z.number().positive("Price must be positive"),
    stock: z.number().int().nonnegative(),
    description: z.string().optional(),
    category: z.string().optional(),
    imageUrl: z.string().url().optional(),
});

//start controller function
//get all products
export const getProducts = async(req,res)=>{
    try {
        const products = await Product.find();
        res.status(200).json(products);
    }catch (error){
        res.status(500).json({message: "Error fetching products",error});
    }
};

//get single product by id
export const getProduct = async (req,res) => {
    try {
        const product = await Product.findById(res.params.id);
        if(!product) {
            return res.status(404).json({message: "Product not found"});
        }
        res.status(200).json(product);
    }catch (error) {
        res.status(500).json({message: "Error fetching product",error});
    }
};

//create new product
export const createProduct = async (req,res)=> {
    try {
        const parsed = productValidator.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({errors: parsed.error.errors});
        }
        const product = new Product(parsed.data);
        await product.save();
        res.status(201).json(product);
    }catch(error){
        res.status(500).json({message: "Error creating product",error});
    }
};

//update product by id
export const updateProduct = async (req,res) => {
    try {
        const parsed = productValidator.safeParse(req.body);
        if(!parsed.success){
            return res.status(400).json({errors: parsed.error.errors});
        }
        const product = await Product.findByAndUpdate(
            req.params.id,
            parsed.data,
            {new: true}
        );

        if(!product){
            return res.status(404).json({message: "Product not found"});
        }

        res.status(200).json(product);
    }catch (error){
        res.status(500).json({message: "Error updating product",errro});
    }
};

//delete product by id
export const deleteProduct = async (req,res)=>{
    try{
        const product = await Product.findByIdAndDelete(req.params.id);
        if(!product) {
            return res.status(404).json({message: "Product not found"});
        }
        res.status(200).json({message: "Product deleted successfully"});
    }catch (error){
        res.status(500).json({message: "Error deleting product",error});
    }
};