
import Order from "../models/Order.js";

const normalizePhone = (value) =>
  String(value || "").replace(/\D/g, "");

export const trackCustomerOrder = async (req, res) => {
  try {
    const orderNumber = String(req.body.orderNumber || "")
      .trim()
      .toUpperCase();

    const phone = normalizePhone(req.body.phone);

    if (!orderNumber || !phone) {
      return res.status(400).json({
        success: false,
        message: "Order number and phone number are required.",
      });
    }

    if (phone.length < 10 || phone.length > 15) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number.",
      });
    }

    const order = await Order.findOne({ orderNumber })
      .select(
        "orderNumber customer.phone items subtotal deliveryFee total paymentMethod paymentStatus orderStatus createdAt updatedAt"
      )
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your details.",
      });
    }

    const savedPhone = normalizePhone(order.customer?.phone);

    if (!savedPhone || savedPhone !== phone) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your details.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details retrieved successfully.",
      data: {
        orderNumber: order.orderNumber,
        items: order.items.map((item) => ({
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          color: item.color,
        })),
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  } catch (error) {
    console.error("Customer order tracking error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to track your order. Please try again.",
    });
  }
};
