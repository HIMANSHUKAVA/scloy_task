import rat_model from "../Model/ratingmodel.js";
import order_model from "../Model/OrdersModel.js";
import product_model from "../Model/ProductModel.js";

export async function Addrating(userid, rating) {
  try {
    if (!userid) {
      throw new Error("User not found");
    }

    const orderdeta = await order_model.findOne({
      _id: rating.orderId,
      userId: userid,
    });

    if (!orderdeta) {
      throw new Error("Order not found for this user");
    }

    if (orderdeta.orderStatus !== "Delivered") {
      throw new Error("Order delivery pending");
    }

    const productexist = orderdeta.products.some(
      (item) => item.productId.toString() === rating.productId,
    );

    if (!productexist) {
      throw new Error("Product not found in this order");
    }

    if (
      !Number.isInteger(Number(rating.rating)) ||
      Number(rating.rating) < 1 ||
      Number(rating.rating) > 5
    ) {
      throw new Error("Rating must be between 1 and 5");
    }

    if (!rating.reviewTitle?.trim()) {
      throw new Error("Review title is required");
    }

    // Duplicate review check
    const existreview = await rat_model.findOne({
      userId: userid,
      productId: rating.productId,
      orderId: orderdeta._id,
    });

    if (existreview) {
      throw new Error("You have already reviewed this product");
    }

    const deta = {
      userId: userid,
      productId: rating.productId,
      orderId: orderdeta._id,
      rating: Number(rating.rating),
      reviewTitle: rating.reviewTitle.trim(),
      reviewDescription: rating.reviewDescription?.trim() || "",
    };

    const savedeta = await rat_model.create(deta);

    return savedeta;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function GetProductReviews(producid, query) {
  try {
    const productdeta = await product_model.findById(producid);

    if (!productdeta) {
      throw new Error("product deta not found");
    }

    const page = Math.max(1, Number(query.page) || 1);

    const limit = Math.max(1, Number(query.limit) || 5);
    const skip = (page - 1) * limit;

    let sort = { createdAt: -1 };

    if (query.sort === "highest") {
      sort = { rating: -1 };
    } else if (query.sort === "lowest") {
      sort = { rating: 1 };
    }

    const rating_deta = await rat_model
      .find({
        productId: producid,
        reviewStatus: "Visible",
      })
      .sort(sort)
      .populate("userId", "username email")
      .skip(skip)
      .limit(limit);

    //   toral review
    const totalreview = await rat_model.countDocuments({
      productId: producid,
      reviewStatus: "Visible",
    });

    const avg_Rating = await rat_model.aggregate([
      {
        $match: {
          productId: productdeta._id,
          reviewStatus: "Visible",
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    const averageRating =
      avg_Rating.length > 0
        ? Number(avg_Rating[0].averageRating.toFixed(1))
        : 0;

    return {
      productName: productdeta.productName,
      averageRating,
      totalreview,
      currentPage: page,
      totalPages: Math.ceil(totalreview / limit),
      reviews: rating_deta,
    };
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function GetMyReviews(userid, query = {}) {
  try {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 5));
    const skip = (page - 1) * limit;

    let sort = { createdAt: -1 };

    if (query.sort === "highest") {
      sort = { rating: -1 };
    } else if (query.sort === "lowest") {
      sort = { rating: 1 };
    }

    const rat_deta = await rat_model
      .find({ userId: userid })
      .populate("productId", "productName sku price productImage")
      .populate("userId", "username")
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const totalReviews = await rat_model.countDocuments({
      userId: userid,
    });

    return {
      totalReviews,
      currentPage: page,
      totalPages: Math.ceil(totalReviews / limit),
      reviews: rat_deta,
    };
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function UpdateReview(id, userid, rating) {
  try {
    const existratdeta = await rat_model.findOne({
      _id: id,
      userId: userid,
    });

    if (!existratdeta) {
      throw new Error("Review not found");
    }

    if (
      !Number.isInteger(Number(rating.rating)) ||
      Number(rating.rating) < 1 ||
      Number(rating.rating) > 5
    ) {
      throw new Error("Rating must be between 1 and 5");
    }

    if (!rating.reviewTitle?.trim()) {
      throw new Error("Review title is required");
    }

    const updatedeta = await rat_model.findByIdAndUpdate(
      id,
      {
        rating: Number(rating.rating),
        reviewTitle: rating.reviewTitle.trim(),
        reviewDescription: rating.reviewDescription?.trim() || "",
      },
      { new: true, runValidators: true },
    );

    return updatedeta;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function Deletereview(id, userid) {
  try {
    const deta = await rat_model.findByIdAndDelete({
      _id: id,
      userId: userid,
    });

    if (!deta) {
      throw new Error("Review not found");
    }

    return "deta deleted successfully";
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function GetallReviewBydAdmin() {
  try {
    const deta = await rat_model
      .find()
      .populate("productId", "productName sku price")
      .populate("userId", "username email");

    return deta;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function Getsinglereviewapibyadmin(id) {
  try {
    const deta = await rat_model
      .findById(id)
      .populate("userId", "username email");

    if (!deta) {
      throw new Error("Review not found");
    }

    return deta;
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function deleteadminreview(id) {
  try {
    const deta = await rat_model.findByIdAndDelete(id);

    if (!deta) {
      throw new Error("Review not found");
    }

    return "Review deleted successfully";
  } catch (error) {
    throw new Error(error.message);
  }
}

export async function updatereviewstatus(id, status) {
  try {
    if (!["Visible", "Hidden"].includes(status)) {
      throw new Error("Invalid review status");
    }

    const result = await rat_model.findByIdAndUpdate(
      id,
      {
        reviewStatus: status,
      },
      { new: true, runValidators: true },
    );

    if (!result) {
      throw new Error("Review not found");
    }
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}
