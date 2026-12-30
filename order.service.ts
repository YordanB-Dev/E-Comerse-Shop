import { orderRepository } from "./orderRepository.js";
import { AppError } from "../../utils/AppError.js";
import type { CreateOrderData } from "../orders/orderRepository.js";

export const orderService = {
    async createOrder(data: CreateOrderData) {

        if (!data.customer_name || data.customer_name.trim().length < 2) {
            throw new AppError("Invalid custimer name", 400);
        }

        if (!data.customer_email || data.customer_email.trim().length === 0) {
            throw new AppError("Invlaid customer email", 400);
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(data.customer_email.trim())) {
            throw new AppError("Invalid customer email", 400)
        }

        if (!data.shipping_address || data.shipping_address.trim().length === 0) {
            throw new AppError("Invlaid shipping addresse", 400);
        }

        if (!Array.isArray(data.items) || data.items.length === 0) {
            throw new AppError("Order must contain at least one product", 400);
        }

        const productIds = new Set<number>();

        for (const item of data.items) {

            if (!Number.isInteger(item.product_id) || item.product_id <= 0) {
                throw new AppError("Invalid product ID", 400);
            }

            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                throw new AppError("Invalid product quantity", 400);
            }

            if (productIds.has(item.product_id)) {
                throw new AppError("Duplicate products are not allowed", 400);
            }

            productIds.add(item.product_id);
        }

        return await orderRepository.createOrder(data);
    },

    async getOrderById(id: number) {

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("Invalid order ID", 400);
        }

       const order = await orderRepository.getOrderById(id);

        if (!order) {
            throw new AppError("Invalid order", 404);
        }

        return order;
    },

    async getAllOrders() {
        const result = await orderRepository.getAllOrders();
        return result;
    }
};

export default orderService;
