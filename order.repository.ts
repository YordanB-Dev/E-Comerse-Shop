import pool from "../../db.js";
import { AppError } from "../../utils/AppError.js";

type OrderStatus =
    "pending"
    "processing"
    "shipped"
    "delivered"
    "cancelled"

 
interface Order {
    id: number;
    user_id: number;
    total_price: string | number;
    status: OrderStatus;
    created_at: Date;
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    quantity: number;
    unit_price: string | number;
}

export interface CreateOrderData {
    user_id: number | null;
    customer_name: string;
    customer_email: string;
    shipping_address: string;
    items: {
        product_id: number;
        quantity: number;
    }[];
}


export const orderRepository = {

    async createOrder(data: CreateOrderData) {

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            let totalPrice = 0;

            const orderResult = await  pool.query (
                `INSERT INTO orders
                user_id, custommer_name, custommer_email, shipping_addresse
                VALUES ($1, $2, $3, $4)
                RETURINING *`, 
                [
                    data.user_id,
                    data.customer_name,
                    data.customer_email,
                    data.shipping_address
                ]
            );

            const order = orderResult.rows[0];

            for(const item of data.items) {
                const productResult = await pool.query (
                    `SELECT id, name, price, stock
                    FROM WHERE id = $1 FOR UPDATE`,
                    [item.product_id]
                );

                const product = productResult.rows[0];

                if (!product) {
                    throw new AppError(`Product ${item.product_id} not found`, 404);
                }

                if (item.product_id < item.quantity) {
                    throw new AppError(`Not enouh amount for ${item.product_id}`, 400);
                }

                await client.query (
                    `INSERT INTO product_items
                    (order_id, product_id, quantity, unit_price)
                    VALUES ($1, $2, $3, $4)`,
                    [
                        order.id,
                        product.id,
                        item.quantity,
                        product.price
                    ]
                );

                await client.query (
                    `UPDATE products
                    SET stock = - $1
                    WHERE id = $2`,
                    [
                        item.quantity,
                        product.id
                    ]
                );

                totalPrice += Number(product.price) * item.quantity;

                await client.query (
                    `UPDATE orders
                    SET total_price = $1
                    WHERE id = $2`,
                    [totalPrice, order.id]
                );
            }
        } catch(error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },

    async getAllOrders() {
        const result = await pool.query (
            `SELECT * FROM orders WHERE id = $1`,
        );

        return result.rows;
    },

    async getOrderById(id: number) {
        const result = await pool.query (
            `SELECT * FROM orders WHERE id = $1`,
            [id]
        );

        return result.rows[0];
    },

    async deleteOrder(id: number) {
        const result = await pool.query(
            `DELETE products FROM orders WHERE id = $1`,
            [id]
        );

        return result.rows[0];
    },
};

export default orderRepository;
