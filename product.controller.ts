import type { Request, Response } from "express";
import productService from "../services/productService.js";
import asyncHandler from "../../asyncHandler.js";



export const productController = {

    getAll: asyncHandler(async(req: Request, res: Response) => {
        const result = await productService.getAllProducts(req.query);
        return res.status(200).json(result);
    }),

    getById: asyncHandler(async(req: Request, res: Response) => {
        const id = Number(req.params.id);
        const result = await productService.getProductById(id, req.query.includeCategory === "true")
        return res.status(200).json(result);
    }),

    create: asyncHandler(async(req: Request, res: Response) => {
        const {name, description, price, stock, image_url, category_id} = req.body
        const result = await productService.createProduct(name, description, price, stock, image_url, category_id);
        return res.status(201).json(result);
    }),

    update: asyncHandler(async(req: Request, res: Response) => {
        const id = Number(req.params.id);
        const data = req.body;
        const result = await productService.updateProduct(id, data);
        return res.status(200).json(result);
    }),

    delete: asyncHandler(async(req: Request, res: Response) => {
        const id = Number(req.params.id);
        const result = await productService.deleteProduct(id);
        return res.status(200).json(result);
    })
};

export default productController;
