
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const allowedStatuses = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

// Dashboard analytics
export const getAdminOrderStats = async (req, res) => {
  try {
    const [
      totalOrders,
      placedOrders,
      confirmedOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      revenueResult,
      recentOrders,
      monthlySales,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "PLACED" }),
      Order.countDocuments({ orderStatus: "CONFIRMED" }),
      Order.countDocuments({ orderStatus: "PROCESSING" }),
      Order.countDocuments({ orderStatus: "SHIPPED" }),
      Order.countDocuments({ orderStatus: "DELIVERED" }),
      Order.countDocuments({ orderStatus: "CANCELLED" }),

      Order.aggregate([
        { $match: { orderStatus: "DELIVERED" } },
        {
          $group: {
            _id: null,
            revenue: { $sum: "$total" },
          },
        },
      ]),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      Order.aggregate([
        {
          $match: {
            orderStatus: "DELIVERED",
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth() - 5,
                1
              ),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.revenue || 0;

    return res.status(200).json({
      success: true,
      message: "Dashboard order statistics fetched successfully.",
      data: {
        totalOrders,
        placedOrders,
        confirmedOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue,
        monthlySales,
        recentOrders,
      },
    });
  } catch (error) {
    console.error("Dashboard order stats error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load order analytics.",
    });
  }
};

// GET all orders for admin
export const getAdminOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.status && req.query.status !== "ALL") {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status.",
        });
      }

      filter.orderStatus = req.query.status;
    }

    if (req.query.search?.trim()) {
      const search = req.query.search.trim();

      filter.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "customer.name": { $regex: search, $options: "i" } },
        { "customer.phone": { $regex: search, $options: "i" } },
      ];
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully.",
      data: orders,
      pagination: {
        totalOrders,
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Get admin orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
};

// UPDATE order status
export const updateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id).session(session);

      if (!order) {
        throw new Error("Order not found.");
      }

      if (order.orderStatus === status) {
        throw new Error("Order already has this status.");
      }

      if (order.orderStatus === "CANCELLED") {
        throw new Error("Cancelled orders cannot be updated.");
      }

      if (
        order.orderStatus === "DELIVERED" ||
        (status === "CANCELLED" && order.orderStatus === "SHIPPED")
      ) {
        throw new Error(
          "This order cannot be cancelled or changed from its current status."
        );
      }

      if (status === "CANCELLED") {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
      }

      order.orderStatus = status;
      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update order status error:", error.message);

    return res.status(
      error.message === "Order not found." ? 404 : 400
    ).json({
      success: false,
      message: error.message || "Unable to update order status.",
    });
  } finally {
    await session.endSession();
  }
};
