
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      customer,
      shippingAddress,
      items,
      paymentMethod = "COD",
    } = req.body;

    if (
      !customer?.name ||
      !customer?.phone ||
      !shippingAddress?.city ||
      !shippingAddress?.area ||
      !shippingAddress?.address
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required customer and address fields.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (!["COD", "EASYPAISA", "JAZZCASH"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const normalizedItems = new Map();

    for (const item of items) {
      if (
        !mongoose.isValidObjectId(item.productId) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) < 1 ||
        Number(item.quantity) > 20
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const key = `${item.productId}-${String(item.color || "").trim()}`;
      const existing = normalizedItems.get(key);

      normalizedItems.set(key, {
        productId: item.productId,
        color: String(item.color || "").trim(),
        quantity: Number(item.quantity) + (existing?.quantity || 0),
      });
    }

    const requestedItems = [...normalizedItems.values()];

    if (requestedItems.some((item) => item.quantity > 20)) {
      return res.status(400).json({
        success: false,
        message: "Maximum quantity per product is 20.",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const requested of requestedItems) {
        const product = await Product.findOneAndUpdate(
          {
            _id: requested.productId,
            isActive: true,
            stock: { $gte: requested.quantity },
          },
          {
            $inc: { stock: -requested.quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!product) {
          throw new Error(
            "A product is unavailable or does not have enough stock."
          );
        }

        const price = Number(product.price);

        if (!Number.isFinite(price) || price < 0) {
          throw new Error("Invalid product price.");
        }

        subtotal += price * requested.quantity;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0] || "",
          price,
          color: requested.color,
          quantity: requested.quantity,
        });
      }

      const deliveryFee = Number(process.env.DELIVERY_FEE || 0);

      const [order] = await Order.create(
        [
          {
            orderNumber: `MSC-${Date.now()}-${Math.floor(
              1000 + Math.random() * 9000
            )}`,
            customer,
            shippingAddress,
            items: orderItems,
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            paymentMethod,
            paymentStatus: "PENDING",
            orderStatus: "PLACED",
          },
        ],
        { session }
      );

      createdOrder = order;
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully.",
      data: {
        orderNumber: createdOrder.orderNumber,
        total: createdOrder.total,
        orderStatus: createdOrder.orderStatus,
        paymentStatus: createdOrder.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Create order error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place your order.",
    });
  } finally {
    await session.endSession();
  }
};
