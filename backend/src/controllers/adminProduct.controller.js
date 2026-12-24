
import Product from "../models/Product.js";

// GET /api/products/admin/stats
export const getAdminProductStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      activeProducts,
      inactiveProducts,
      featuredProducts,
      stockResult,
      recentProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: false }),
      Product.countDocuments({
        isActive: true,
        isFeatured: true,
      }),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            totalStock: { $sum: "$stock" },
          },
        },
      ]),
      Product.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name price stock images category season createdAt")
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin statistics fetched successfully.",
      data: {
        totalProducts,
        activeProducts,
        inactiveProducts,
        featuredProducts,
        totalStock: stockResult[0]?.totalStock || 0,
        recentProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/products/admin/list
// Admin: Get active and inactive products
export const getAdminProducts = async (req, res, next) => {
  try {
    const {
      search = "",
      season,
      category,
      status = "all",
      page = 1,
      limit = 12,
      sort = "newest",
    } = req.query;

    const filter = {};

    if (search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
        { sku: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (season && ["summer", "winter"].includes(season.toLowerCase())) {
      filter.season = season.toLowerCase();
    }

    if (category) {
      filter.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12));

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLowToHigh: { price: 1 },
      priceHighToLow: { price: -1 },
      name: { name: 1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;
    const skip = (pageNumber - 1) * limitNumber;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sortBy)
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin products fetched successfully.",
      data: products,
      pagination: {
        totalProducts,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalProducts / limitNumber),
        limit: limitNumber,
      },
    });
  } catch (error) {
    next(error);
  }
};
