import type { Request, Response } from "express";
import asyncHandler from "../../asyncHandler.js";
import { orderService } from "./orderService.js";

export const orderController = {

create: asyncHandler(async(req: Request, res: Response) => {
    const data = req.body;

    const result = await orderService.createOrder(data);

    return res.status(201).json(result);
}),

getByID: asyncHandler(async(req: Request, res: Response) => {
    const id = Number(req.params.id);

    const result = await orderService.getOrderById(id);

    return res.status(200).json(result);
}),

getAll: asyncHandler(async(req: Request, res: Response) => {
    const result = await orderService.getAllOrders();
    return res.status(200).json(result);
})
}
