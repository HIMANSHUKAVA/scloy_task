
import coupan_model from "../Model/Coupanm.js";
import order_model from "../Model/OrdersModel.js";
import payment_model from "../Model/payment.js";

// ==========================================
// 1. ADD COUPON
// ==========================================

export async function AddCoupan(coupan) {
  try {
    const couponCode = coupan.couponCode.trim().toUpperCase();

    const existingCoupan = await coupan_model.findOne({
      couponCode,
    });

    if (existingCoupan) {
      throw new Error("Duplicate coupon code is not valid");
    }

    const result = await coupan_model.create({
      ...coupan,
      couponCode,
    });

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 2. VIEW COUPONS
// ==========================================

export async function viewcoupans() {
  try {
    return await coupan_model.find();
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 3. COUPON BY ID
// ==========================================

export async function CoupanById(id) {
  try {
    const result = await coupan_model.findById(id);

    if (!result) {
      throw new Error("Coupon not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 4. UPDATE COUPON
// ==========================================

export async function UpdateCoupan(id, coupan) {
  try {
    const result = await coupan_model.findByIdAndUpdate(
      id,
      {
        ...coupan,
        ...(coupan.couponCode && {
          couponCode: coupan.couponCode.trim().toUpperCase(),
        }),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!result) {
      throw new Error("Coupon not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 5. UPDATE COUPON STATUS
// ==========================================

export async function UpdateStatus(id, status) {
  try {
    const result = await coupan_model.findByIdAndUpdate(
      id,
      {
        isActive: status,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!result) {
      throw new Error("Coupon not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 6. DELETE COUPON
// ==========================================

export async function DeleteCoupan(id) {
  try {
    const result = await coupan_model.findByIdAndDelete(id);

    if (!result) {
      throw new Error("Coupon not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 7. COUPON USAGE DETAILS
// ==========================================

export async function CoupanUsageDetails(id) {
  try {
    const result = await coupan_model
      .findById(id)
      .populate("usageDetails.userId")
      .populate("usageDetails.orderId");

    if (!result) {
      throw new Error("Coupon not found");
    }

    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 8. APPLY COUPON
// ==========================================

export async function ApplyCoupan(coupancode, userid, orderid) {
  try {
    // 1. Find coupon
    const coupandeta = await coupan_model.findOne({
      couponCode: coupancode.trim().toUpperCase(),
    });

    if (!coupandeta) {
      throw new Error("Coupon code doesn't exist");
    }

    // 2. Check coupon dates
    const currentDate = new Date();

    if (currentDate > coupandeta.expiryDate) {
      throw new Error("Coupon has expired");
    }

    if (currentDate < coupandeta.startDate) {
      throw new Error("Coupon has not started yet");
    }

    // 3. Check active status
    if (!coupandeta.isActive) {
      throw new Error("Currently coupon is not active");
    }

    // 4. Check usage limit
    if (coupandeta.usedCount >= coupandeta.usageLimit) {
      throw new Error("Coupon usage limit reached");
    }

    // 5. Find order
    const orderdeta = await order_model.findById(orderid);

    if (!orderdeta) {
      throw new Error("Order not found");
    }

    // 6. Check order ownership
    if (orderdeta.userId.toString() !== userid.toString()) {
      throw new Error("Access denied");
    }

    // 7. Find payment
    const paymentdeta = await payment_model.findOne({
      Order_ID: orderid,
    });

    if (!paymentdeta) {
      throw new Error("Payment record not found");
    }

    // 8. Check payment status
    if (paymentdeta.Payment_Status === "Paid") {
      throw new Error("Coupon cannot be changed after payment");
    }

    // 9. Check already applied coupon
    if (orderdeta.couponCode) {
      throw new Error(
        `Coupon ${orderdeta.couponCode} is already applied to this order`
      );
    }

    // 10. Get original amount
    const originalAmount =
      orderdeta.originalGrandTotal !== null &&
      orderdeta.originalGrandTotal !== undefined
        ? Number(orderdeta.originalGrandTotal)
        : Number(orderdeta.grandTotal);

    if (!Number.isFinite(originalAmount) || originalAmount <= 0) {
      throw new Error("Invalid order amount");
    }

    // 11. Check minimum order amount
    if (originalAmount < coupandeta.minOrderAmount) {
      throw new Error("Minimum order amount not reached");
    }

    // 12. Calculate discount
    let discountAmount = 0;

    if (coupandeta.discountType === "Percentage") {
      discountAmount =
        (originalAmount * coupandeta.discountValue) / 100;

      if (
        coupandeta.maxDiscount !== null &&
        coupandeta.maxDiscount !== undefined
      ) {
        discountAmount = Math.min(
          discountAmount,
          coupandeta.maxDiscount
        );
      }
    } else if (coupandeta.discountType === "Fixed") {
      discountAmount = Math.min(
        Number(coupandeta.discountValue),
        originalAmount
      );
    } else {
      throw new Error("Invalid discount type");
    }

    // 13. Round discount
    discountAmount = Math.round(discountAmount * 100) / 100;

    // 14. Calculate final amount
    const finalAmount = Math.max(
      0,
      originalAmount - discountAmount
    );

    // 15. Update order
    orderdeta.originalGrandTotal = originalAmount;
    orderdeta.discountAmount = discountAmount;
    orderdeta.grandTotal = finalAmount;
    orderdeta.couponCode = coupandeta.couponCode;

    await orderdeta.save();

    // 16. Update payment amount
    paymentdeta.Grand_Total = finalAmount;

    await paymentdeta.save();

    return {
      success: true,
      message: "Coupon applied successfully",
      couponCode: coupandeta.couponCode,
      originalAmount,
      discountAmount,
      finalAmount,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 9. REMOVE COUPON
// ==========================================

export async function RemoveCoupan(userid, orderid) {
  try {
    // 1. Find order
    const orderdeta = await order_model.findById(orderid);

    if (!orderdeta) {
      throw new Error("Order not found");
    }

    // 2. Check ownership
    if (orderdeta.userId.toString() !== userid.toString()) {
      throw new Error("Access denied");
    }

    // 3. Find payment
    const paymentdeta = await payment_model.findOne({
      Order_ID: orderid,
    });

    // 4. Check payment status
    if (paymentdeta?.Payment_Status === "Paid") {
      throw new Error("Cannot remove coupon after payment");
    }

    // 5. Check coupon applied
    if (!orderdeta.couponCode) {
      throw new Error("No coupon applied to this order");
    }

    // 6. Restore original amount
    const originalAmount =
      orderdeta.originalGrandTotal !== null &&
      orderdeta.originalGrandTotal !== undefined
        ? Number(orderdeta.originalGrandTotal)
        : Number(orderdeta.grandTotal) +
          Number(orderdeta.discountAmount || 0);

    if (!Number.isFinite(originalAmount)) {
      throw new Error("Invalid original order amount");
    }

    // 7. Restore order amount
    orderdeta.grandTotal = originalAmount;
    orderdeta.originalGrandTotal = null;
    orderdeta.discountAmount = 0;
    orderdeta.couponCode = null;

    await orderdeta.save();

    // 8. Restore payment amount
    if (paymentdeta) {
      paymentdeta.Grand_Total = originalAmount;
      await paymentdeta.save();
    }

    return {
      success: true,
      message: "Coupon removed successfully",
      originalAmount,
      discountAmount: 0,
      finalAmount: originalAmount,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}

// ==========================================
// 10. UPDATE COUPON USAGE AFTER PAYMENT SUCCESS
// ==========================================

export async function UpdateCoupanUsage(orderid) {
  try {
    // 1. Find order
    const orderdeta = await order_model.findById(orderid);

    if (!orderdeta) {
      throw new Error("Order not found");
    }

    // 2. Check payment status
    const paymentdeta = await payment_model.findOne({
      Order_ID: orderid,
    });

    if (!paymentdeta || paymentdeta.Payment_Status !== "Paid") {
      throw new Error("Payment is not successful");
    }

    // 3. Check coupon applied
    if (!orderdeta.couponCode) {
      return {
        success: true,
        message: "No coupon applied to this order",
      };
    }

    // 4. Find coupon
    const coupandeta = await coupan_model.findOne({
      couponCode: orderdeta.couponCode,
    });

    if (!coupandeta) {
      throw new Error("Coupon not found");
    }

    // 5. Check duplicate usage
    const alreadyUsed = coupandeta.usageDetails.some(
      (item) => item.orderId?.toString() === orderid.toString()
    );

    if (alreadyUsed) {
      return {
        success: true,
        message: "Coupon usage already recorded",
        usedCount: coupandeta.usedCount,
      };
    }

    // 6. Update usage atomically
    const updatedCoupon = await coupan_model.findOneAndUpdate(
      {
        _id: coupandeta._id,
        usedCount: { $lt: coupandeta.usageLimit },
        "usageDetails.orderId": { $ne: orderdeta._id },
      },
      {
        $inc: {
          usedCount: 1,
        },
        $push: {
          usageDetails: {
            userId: orderdeta.userId,
            orderId: orderdeta._id,
            discountAmount: orderdeta.discountAmount,
            usedAt: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCoupon) {
      const latestCoupon = await coupan_model.findById(
        coupandeta._id
      );

      const duplicateUsage = latestCoupon?.usageDetails.some(
        (item) => item.orderId?.toString() === orderid.toString()
      );

      if (duplicateUsage) {
        return {
          success: true,
          message: "Coupon usage already recorded",
          usedCount: latestCoupon.usedCount,
        };
      }

      throw new Error("Coupon usage limit reached");
    }

    return {
      success: true,
      message: "Coupon usage updated successfully",
      usedCount: updatedCoupon.usedCount,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}
