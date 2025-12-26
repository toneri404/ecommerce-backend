import express from "express";
import{
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
}from "../controllers/product.controller.js";

const router = express.Router();

router.get("/",getProducts);
router.get("/:id",getProduct);
router.get("/",createProduct);
router.get("/:id",updateProduct);
router.get("/:id",deleteProduct);

export default router;