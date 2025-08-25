const Product = require("../models/Product");
const Category = require("../models/Category");

const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      minPrice,
      maxPrice,
      sortBy = "created_at",
      sortOrder = "desc",
    } = req.query;

    let query = Product.query()
      .withGraphJoined("category")
      .where("products.isActive", true);

    // Apply filters
    if (category) {
      query = query.where("categoryId", category);
    }

    if (search) {
      query = query.where((builder) => {
        builder
          .where("products.name", "ilike", `%${search}%`)
          .orWhere("products.description", "ilike", `%${search}%`)
          .orWhere("products.brand", "ilike", `%${search}%`);
      });
    }

    if (minPrice) {
      query = query.where("price", ">=", parseFloat(minPrice));
    }

    if (maxPrice) {
      query = query.where("price", "<=", parseFloat(maxPrice));
    }

    // Apply sorting
    query = query.orderBy(`products.${sortBy}`, sortOrder);

    // Apply pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const products = await query.limit(parseInt(limit)).offset(offset);

    // Get total count for pagination
    const totalCount = await Product.query()
      .where("isActive", true)
      .count()
      .first();

    res.json({
      products,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(parseInt(totalCount.count) / parseInt(limit)),
        totalItems: parseInt(totalCount.count),
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.query()
      .findById(id)
      .withGraphJoined("category")
      .where("products.isActive", true);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      categoryId,
      imageUrl,
      images,
      brand,
    } = req.body;

    const product = await Product.query().insert({
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      categoryId: parseInt(categoryId),
      imageUrl,
      images,
      brand,
    });

    const createdProduct = await Product.query()
      .findById(product.id)
      .withGraphJoined("category");

    res.status(201).json({
      message: "Product created successfully",
      product: createdProduct,
    });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const product = await Product.query()
      .patchAndFetchById(id, updateData)
      .withGraphJoined("category");

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Product.query().patchAndFetchById(id, {
      isActive: false,
    });

    if (!deleted) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
