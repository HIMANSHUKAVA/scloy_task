
import return_model from "../Model/Retrunm.js";
import refund_model from "../Model/Refundm.js";
import order_model from "../Model/OrdersModel.js";
import payment_model from "../Model/payment.js";
import { getCashfreeClient } from "../config/cashfree.js";
import crypto from "node:crypto";

// =====================================
// CUSTOMER RETURN APIs
// =====================================

// 1. Add Return / Replacement Request

export async function Add(returna) {
  const {
    Order_Id,
    User_Id,
    Product_Id,
    Request_Type,
    Reason,
    Description,
  } = returna;

  if (!Order_Id || !User_Id || !Product_Id) {
    throw new Error("Order, User and Product are required");
  }

  const orderdeta = await order_model.findOne({
    _id: Order_Id,
    userId: User_Id,
  });

  if (!orderdeta) {
    throw new Error("Order not found");
  }

  if (orderdeta.orderStatus !== "Delivered") {
    throw new Error("Return is allowed only for delivered orders");
  }

  const productexists = orderdeta.products.find(
    (item) => String(item.productId) === String(Product_Id),
  );

  if (!productexists) {
    throw new Error("Product not found in this order");
  }

  const delivered = orderdeta.statusHistory.find(
    (item) => item.status === "Delivered",
  );

  if (!delivered?.updatedAt) {
    throw new Error("Delivery date not found");
  }

  const deliveredDate = new Date(delivered.updatedAt);

  if (Number.isNaN(deliveredDate.getTime())) {
    throw new Error("Invalid delivery date");
  }

  const days =
    (Date.now() - deliveredDate.getTime()) / (1000 * 60 * 60 * 24);

  if (days < 0 || days > 7) {
    throw new Error("Return window expired");
  }

  if (!["Return", "Replacement"].includes(Request_Type)) {
    throw new Error("Invalid request type");
  }

  const allowedReasons = [
    "Damaged Product",
    "Defective Product",
    "Wrong Product",
    "Missing Parts",
    "Product Not As Described",
    "Quality Issue",
    "Other",
  ];

  if (!allowedReasons.includes(Reason)) {
    throw new Error("Invalid return reason");
  }

  if (!Description || !Description.trim()) {
    throw new Error("Description is required");
  }

  if (Description.trim().length > 1000) {
    throw new Error("Description cannot exceed 1000 characters");
  }

  const images = returna.Images || [];

  if (!Array.isArray(images) || images.length > 5) {
    throw new Error("Maximum 5 images are allowed");
  }

  const existreq = await return_model.findOne({
    User_ID: User_Id,
    Order_ID: Order_Id,
    Product_ID: Product_Id,
    Status: {
      $in: ["Requested", "Approved", "Product Received"],
    },
  });

  if (existreq) {
    throw new Error("Duplicate request not allowed");
  }

  const paymentdeta = await payment_model
    .findOne({
      Order_ID: Order_Id,
      User_ID: User_Id,
      Payment_Status: "Paid",
    })
    .sort({ createdAt: -1 });

  if (!paymentdeta) {
    throw new Error("Successful payment record not found");
  }

  const quantity = Number(productexists.quantity);

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Invalid product quantity in order");
  }

  const result = await return_model.create({
    User_ID: User_Id,
    Order_ID: Order_Id,
    Product_ID: Product_Id,
    Payment_ID: paymentdeta._id,
    Return_Quantity: quantity,
    Request_Type,
    Reason,
    Description: Description.trim(),
    Images: images,
    Status: "Requested",
    Admin_Reason: "",
  });

  return {
    success: true,
    message: "Return request submitted successfully",
    data: result,
  };
}

// 2. Customer View Own Returns

export async function view(userid) {
  return await return_model
    .find({ User_ID: userid })
    .populate("Order_ID")
    .populate("Product_ID")
    .populate("Payment_ID")
    .sort({ createdAt: -1 });
}

// 3. Customer Find Own Return

export async function findbyid(id, userid) {
  const result = await return_model
    .findOne({
      _id: id,
      User_ID: userid,
    })
    .populate("Order_ID")
    .populate("Product_ID")
    .populate("Payment_ID");

  if (!result) {
    throw new Error("Return request not found");
  }

  return result;
}

// 4. Cancel Return Request

export async function cancelrequest(id, userid) {
  const req = await return_model.findOne({
    _id: id,
    User_ID: userid,
  });

  if (!req) {
    throw new Error("Request not found");
  }

  if (req.Status !== "Requested") {
    throw new Error("Request cannot be cancelled");
  }

  req.Status = "Cancelled";
  req.Cancelled_At = new Date();

  await req.save();

  return {
    success: true,
    message: "Return request cancelled successfully",
    data: req,
  };
}

// =====================================
// ADMIN RETURN APIs
// =====================================

// 5. Admin View All Requests

export async function adminview() {
  const result = await return_model
    .find()
    .populate("User_ID", "username Email")
    .populate("Order_ID")
    .populate("Product_ID")
    .populate("Payment_ID")
    .sort({ createdAt: -1 });

  return {
    success: true,
    message: "All return requests fetched successfully",
    data: result,
  };
}

// 6. Admin Find Request By ID

export async function adminfindbyid(id) {
  const result = await return_model
    .findById(id)
    .populate("User_ID", "username Email")
    .populate("Order_ID")
    .populate("Product_ID")
    .populate("Payment_ID");

  if (!result) {
    throw new Error("Return request not found");
  }

  return {
    success: true,
    message: "Return request found successfully",
    data: result,
  };
}

// 7. Approve Request

export async function approve(id, adminid) {
  const req = await return_model.findOneAndUpdate(
    {
      _id: id,
      Status: "Requested",
    },
    {
      $set: {
        Status: "Approved",
        Approved_At: new Date(),
        Admin_Reason: "",
      },
    },
    { new: true, runValidators: true },
  );

  if (!req) {
    throw new Error("Request not found or already processed");
  }

  return {
    success: true,
    message: "Return request approved successfully",
    data: req,
  };
}

// 8. Reject Request

export async function reject(id, adminid, reason) {
  if (!reason || !reason.trim()) {
    throw new Error("Rejection reason is required");
  }

  const req = await return_model.findOneAndUpdate(
    {
      _id: id,
      Status: "Requested",
    },
    {
      $set: {
        Status: "Rejected",
        Admin_Reason: reason.trim(),
      },
    },
    { new: true, runValidators: true },
  );

  if (!req) {
    throw new Error("Request not found or already processed");
  }

  return {
    success: true,
    message: "Return request rejected successfully",
    data: req,
  };
}

// 9. Product Received

export async function productreceived(id, adminid) {
  const req = await return_model.findOneAndUpdate(
    {
      _id: id,
      Status: "Approved",
    },
    {
      $set: {
        Status: "Product Received",
      },
    },
    { new: true, runValidators: true },
  );

  if (!req) {
    throw new Error("Request not found or not approved");
  }

  return {
    success: true,
    message: "Product received successfully",
    data: req,
  };
}

// 10. Complete Replacement Only

export async function complete(id, adminid) {
  const req = await return_model.findOne({
    _id: id,
    Request_Type: "Replacement",
    Status: "Product Received",
  });

  if (!req) {
    throw new Error("Only received replacement requests can be completed");
  }

  req.Status = "Completed";
  req.Completed_At = new Date();

  await req.save();

  return {
    success: true,
    message: "Replacement request completed successfully",
    data: req,
  };
}

// =====================================
// CASHFREE REFUND APIs
// =====================================

// 11. Create Refund + Automatically Initiate Cashfree Refund

export async function createRefund(refunddata, adminid) {
  const {
    Return_Request_ID,
    Refund_Method,
    Admin_Notes,
  } = refunddata;

  if (!Return_Request_ID) {
    throw new Error("Return request ID is required");
  }

  const returndeta = await return_model.findById(Return_Request_ID);

  if (!returndeta) {
    throw new Error("Return request not found");
  }

  if (returndeta.Request_Type !== "Return") {
    throw new Error("Refund is not allowed for replacement");
  }

  if (returndeta.Status !== "Product Received") {
    throw new Error("Product must be received before refund");
  }

  if (Refund_Method !== "Original Payment") {
    throw new Error("Only Original Payment refund through Cashfree is allowed");
  }

  if (returndeta.Refund_ID) {
    throw new Error("Refund already exists for this return");
  }

  const existingrefund = await refund_model.findOne({
    Return_Request_ID: returndeta._id,
  });

  if (existingrefund) {
    throw new Error("Refund already exists for this return");
  }

  const paymentdeta = await payment_model.findOne({
    _id: returndeta.Payment_ID,
    Payment_Status: "Paid",
  });

  if (!paymentdeta) {
    throw new Error("Original successful payment not found");
  }

  if (!paymentdeta.Cashfree_Order_ID) {
    throw new Error("Cashfree Order ID not found");
  }

  const orderdeta = await order_model.findById(returndeta.Order_ID);

  if (!orderdeta) {
    throw new Error("Order not found");
  }

  const productexists = orderdeta.products.find(
    (item) => String(item.productId) === String(returndeta.Product_ID),
  );

  if (!productexists) {
    throw new Error("Product not found in order");
  }

  const orderSubtotal = Number(orderdeta.subtotal);
  const paidAmount = Number(paymentdeta.Grand_Total);

  const productTotal = Number(
    productexists.total ||
      Number(productexists.price) * Number(productexists.quantity),
  );

  if (
    !Number.isFinite(orderSubtotal) ||
    orderSubtotal <= 0 ||
    !Number.isFinite(paidAmount) ||
    paidAmount <= 0 ||
    !Number.isFinite(productTotal) ||
    productTotal <= 0
  ) {
    throw new Error("Invalid order or payment amount");
  }

  if (productTotal > orderSubtotal) {
    throw new Error("Product total cannot exceed order subtotal");
  }

  // Calculate product's proportion of actual paid amount.
  const calculatedRefundAmount = Number(
    ((paidAmount * productTotal) / orderSubtotal).toFixed(2),
  );

  if (
    !Number.isFinite(calculatedRefundAmount) ||
    calculatedRefundAmount <= 0 ||
    calculatedRefundAmount > paidAmount
  ) {
    throw new Error("Calculated refund amount is invalid");
  }

  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIj09PT09PT09PT0gUkVGVU5EIENBTENVTEFUSU9OID09PT09PT09PT0iKQ==__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJldHVybiBJRDoiLCByZXR1cm5kZXRhLl9pZCk=__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk9yZGVyIElEOiIsIG9yZGVyZGV0YS5faWQp__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlBheW1lbnQgSUQ6IiwgcGF5bWVudGRldGEuX2lkKQ==__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIk9yZGVyIFN1YnRvdGFsOiIsIG9yZGVyU3VidG90YWwp__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlByb2R1Y3QgVG90YWw6IiwgcHJvZHVjdFRvdGFsKQ==__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkFjdHVhbCBQYWlkIEFtb3VudDoiLCBwYWlkQW1vdW50KQ==__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhbGN1bGF0ZWQgUmVmdW5kOiIsIGNhbGN1bGF0ZWRSZWZ1bmRBbW91bnQp__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIE9yZGVyIElEOiIsIHBheW1lbnRkZXRhLkNhc2hmcmVlX09yZGVyX0lEKQ==__*/;
  void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIj09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0iKQ==__*/;

  const newrefund = await refund_model.create({
    Return_Request_ID: returndeta._id,
    Order_ID: returndeta.Order_ID,
    Payment_ID: paymentdeta._id,
    User_ID: returndeta.User_ID,
    Refund_Amount: calculatedRefundAmount,
    Refund_Method: "Original Payment",
    Refund_Status: "Pending",
    Admin_ID: adminid,
    Admin_Notes: Admin_Notes || "",
  });

  returndeta.Refund_ID = newrefund._id;
  returndeta.Refund_Status = "Pending";

  await returndeta.save();

  try {
    const cashfreeResult = await initiateCashfreeRefund(newrefund._id);

    return {
      success: true,
      message: cashfreeResult.message,
      data: cashfreeResult.data,
      cashfree_response: cashfreeResult.cashfree_response,
    };
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQXV0b21hdGljIENhc2hmcmVlIFJlZnVuZCBGYWlsZWQ6IiwgZXJyb3IubWVzc2FnZSk=__*/;

    return {
      success: false,
      message:
        "Refund record created, but Cashfree initiation failed: " +
        error.message,
      initiation_success: false,
      data: await refund_model.findById(newrefund._id),
    };
  }
}

// 12. View All Refunds

export async function viewRefunds() {
  const refunds = await refund_model
    .find()
    .populate("Return_Request_ID")
    .populate("User_ID", "username Email")
    .populate("Order_ID")
    .populate("Payment_ID")
    .populate("Admin_ID", "username Email")
    .sort({ createdAt: -1 });

  return {
    success: true,
    data: refunds,
  };
}

// 13. Find Refund By ID

export async function findRefundById(id) {
  const refund = await refund_model
    .findById(id)
    .populate("Return_Request_ID")
    .populate("User_ID", "username Email")
    .populate("Order_ID")
    .populate("Payment_ID")
    .populate("Admin_ID", "username Email");

  if (!refund) {
    throw new Error("Refund not found");
  }

  return {
    success: true,
    data: refund,
  };
}

// 14. Initiate Cashfree Refund

export async function initiateCashfreeRefund(id) {
  try {
    const refund = await refund_model.findById(id);

    if (!refund) {
      throw new Error("Refund record not found");
    }

    if (refund.Refund_Method !== "Original Payment") {
      throw new Error("This is not a Cashfree refund");
    }

    if (refund.Cashfree_Refund_ID || refund.Refund_Status !== "Pending") {
      throw new Error("Refund already initiated or processed");
    }

    const payment = await payment_model.findOne({
      _id: refund.Payment_ID,
      Payment_Status: "Paid",
    });

    if (!payment) {
      throw new Error("Successful payment not found");
    }

    if (!payment.Cashfree_Order_ID) {
      throw new Error("Cashfree Order ID not found");
    }

    const amount = Number(refund.Refund_Amount);
    const paidAmount = Number(payment.Grand_Total);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isFinite(paidAmount) ||
      paidAmount <= 0 ||
      amount > paidAmount
    ) {
      throw new Error("Invalid refund amount");
    }

    const cashfree = getCashfreeClient();

    const refundIdUnique =
      `R${Date.now()}${crypto.randomUUID().replace(/-/g, "")}`;

    const refundRequest = {
      refund_amount: Number(amount.toFixed(2)),
      refund_id: refundIdUnique,
      refund_note: refund.Admin_Notes || "Customer return refund",
    };

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNBU0hGUkVFIFJFRlVORCBSRVFVRVNUOiIsIHJlZnVuZFJlcXVlc3Qp__*/;
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNBU0hGUkVFIE9SREVSIElEOiIsIHBheW1lbnQuQ2FzaGZyZWVfT3JkZXJfSUQp__*/;

    const response = await cashfree.PGOrderCreateRefund(
      payment.Cashfree_Order_ID,
      refundRequest,
    );

    const data = response.data;

    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIFJlZnVuZCBSZXNwb25zZToiLCBkYXRhKQ==__*/;

    const cashfreeStatus = String(
      data.refund_status || "PENDING",
    ).toUpperCase();

    let refundStatus = "Processing";

    if (cashfreeStatus === "SUCCESS") {
      refundStatus = "Completed";
    } else if (
      cashfreeStatus === "FAILED" ||
      cashfreeStatus === "CANCELLED"
    ) {
      refundStatus = "Failed";
    }

    refund.Cashfree_Refund_ID =
      data.cf_refund_id || data.refund_id || refundIdUnique;

    refund.Cashfree_Refund_Status = cashfreeStatus;
    refund.Refund_Status = refundStatus;
    refund.Refund_Initiated_At = new Date();

    if (refundStatus === "Completed") {
      refund.Refund_Date = new Date();
    }

    await refund.save();

    const returnUpdate = {
      Refund_Status: refundStatus,
    };

    if (refundStatus === "Completed") {
      returnUpdate.Status = "Completed";
      returnUpdate.Completed_At = new Date();
    }

    await return_model.findByIdAndUpdate(
      refund.Return_Request_ID,
      { $set: returnUpdate },
    );

    return {
      success: true,
      message: "Cashfree refund initiated successfully",
      data: refund,
      cashfree_response: data,
    };
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgIkNhc2hmcmVlIFJlZnVuZCBFcnJvcjoiLAogICAgICBlcnJvci5yZXNwb25zZT8uZGF0YSB8fCBlcnJvci5tZXNzYWdlLAogICAgKQ==__*/;

    throw error;
  }
}

// 15. Check Cashfree Refund Status

export async function CheckCashfreeRefundStatus(id) {
  try {
    const refund = await refund_model.findById(id);

    if (!refund) {
      throw new Error("Refund record not found");
    }

    if (!refund.Cashfree_Refund_ID) {
      throw new Error("Cashfree refund ID not found");
    }

    const payment = await payment_model.findById(refund.Payment_ID);

    if (!payment || !payment.Cashfree_Order_ID) {
      throw new Error("Cashfree Order ID not found");
    }

    const cashfree = getCashfreeClient();

    const response = await cashfree.PGOrderFetchRefunds(
      payment.Cashfree_Order_ID,
    );

    const refunds = response.data;

    const cashfreeRefund = refunds.find(
      (item) =>
        String(item.cf_refund_id) === String(refund.Cashfree_Refund_ID),
    );

    if (!cashfreeRefund) {
      throw new Error("Refund not found in Cashfree");
    }

    const status = String(
      cashfreeRefund.refund_status || "",
    ).toUpperCase();

    let refundStatus = "Processing";

    if (status === "SUCCESS") {
      refundStatus = "Completed";

      refund.Refund_Date = cashfreeRefund.processed_at
        ? new Date(cashfreeRefund.processed_at)
        : new Date();

      refund.Refund_Failure_Reason = "";
    } else if (status === "FAILED" || status === "CANCELLED") {
      refundStatus = "Failed";
      refund.Refund_Date = null;
      refund.Refund_Failure_Reason =
        cashfreeRefund.status_description || "Cashfree refund failed";
    }

    refund.Refund_Status = refundStatus;
    refund.Cashfree_Refund_Status = status;

    await refund.save();

    const returnUpdate = {
      Refund_Status: refundStatus,
    };

    if (refundStatus === "Completed") {
      returnUpdate.Status = "Completed";
      returnUpdate.Completed_At = new Date();
    }

    await return_model.findByIdAndUpdate(
      refund.Return_Request_ID,
      { $set: returnUpdate },
    );

    return {
      success: true,
      message: "Cashfree refund status updated successfully",
      data: refund,
      cashfree_response: cashfreeRefund,
    };
  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgIkNoZWNrIENhc2hmcmVlIFJlZnVuZCBFcnJvcjoiLAogICAgICBlcnJvci5yZXNwb25zZT8uZGF0YSB8fCBlcnJvci5tZXNzYWdlLAogICAgKQ==__*/;

    throw error;
  }
}
