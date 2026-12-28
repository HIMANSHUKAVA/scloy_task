
import sellar_paymentmodel from "../Model/paymentsellar.js";
import purchase_model from "../Model/purchasemodel.js";
import Counter from "../Schema/Counter.js";
import whole_model from "../Model/whallsellarmodel.js";

// --------------------------------------------------
// CASHFREE PAYOUT CONFIGURATION
// --------------------------------------------------

function getCashfreeConfig() {
  const clientId = process.env.CASHFREE_PAYOUT_CLIENT_ID?.trim();
  const clientSecret = process.env.CASHFREE_PAYOUT_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    throw new Error("Cashfree Payout credentials are missing");
  }

  const baseUrl =
    process.env.CASHFREE_PAYOUT_ENV === "production"
      ? "https://api.cashfree.com/payout"
      : "https://sandbox.cashfree.com/payout";

  return {
    baseUrl,
    headers: {
      "Content-Type": "application/json",
      "x-client-id": clientId,
      "x-client-secret": clientSecret,
      "x-api-version": "2024-01-01",
    },
  };
}

// --------------------------------------------------
// CASHFREE AUTHORIZATION
// --------------------------------------------------

async function getCashfreeToken(baseUrl, headers) {
  const response = await fetch(`${baseUrl}/v1/authorize`, {
    method: "POST",
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.data?.token) {
    throw new Error(
      data.message || data.message_code || "Cashfree authorization failed"
    );
  }

  return data.data.token;
}

// --------------------------------------------------
// CASHGRAM STATUS MAPPING
// --------------------------------------------------

function mapCashgramStatus(status) {
  const currentStatus = String(status || "").toUpperCase();

  if (currentStatus === "REDEEMED") {
    return "Pending";
  }

  if (["EXPIRED", "DEACTIVATED"].includes(currentStatus)) {
    return "Failed";
  }

  return "Pending";
}

// --------------------------------------------------
// UPDATE PURCHASE ORDER PAYMENT TOTALS
// --------------------------------------------------

async function updatePurchaseOrderPayment(Purchase_Order_ID) {
  const purchase_order = await purchase_model.findById(
    Purchase_Order_ID
  );

  if (!purchase_order) {
    throw new Error("Purchase order not found");
  }

  const successfulPayments = await sellar_paymentmodel.find({
    Purchase_Order_ID,
    Payment_Status: "Success",
  });

  const totalPaid = successfulPayments.reduce(
    (sum, item) => sum + Number(item.Amount || 0),
    0
  );

  const grandTotal = Number(purchase_order.Grand_Total || 0);

  const remaining = Math.max(0, grandTotal - totalPaid);

  const paymentStatus =
    remaining <= 0
      ? "Paid"
      : totalPaid > 0
        ? "Partially Paid"
        : "Unpaid";

  await purchase_model.findByIdAndUpdate(Purchase_Order_ID, {
    Total_Paid: totalPaid,
    Remaining_Amount: remaining,
    Payment_Status: paymentStatus,
  });

  return {
    Total_Paid: totalPaid,
    Remaining_Amount: remaining,
    Payment_Status: paymentStatus,
  };
}

// --------------------------------------------------
// CALCULATE PAID + RESERVED AMOUNT
// --------------------------------------------------

async function getPurchaseOrderPaymentSummary(Purchase_Order_ID) {
  const payments = await sellar_paymentmodel.find({
    Purchase_Order_ID,
    Payment_Status: {
      $in: ["Success", "Pending"],
    },
  });

  let totalPaid = 0;
  let pendingAmount = 0;

  for (const item of payments) {
    const amount = Number(item.Amount || 0);

    if (item.Payment_Status === "Success") {
      totalPaid += amount;
    }

    if (item.Payment_Status === "Pending") {
      pendingAmount += amount;
    }
  }

  return {
    Total_Paid: totalPaid,
    Pending_Amount: pendingAmount,
  };
}

// --------------------------------------------------
// 1. CREATE PAYMENT AND CASHGRAM
// --------------------------------------------------


export async function createpayment(payment) {
  let savedPayment = null;

  try {
    const {
      Purchase_Order_ID,
      Wholesaler_ID,
      Amount,
      Paid_By,
      Notes,
      Payment_Method,
    } = payment;

    if (!Purchase_Order_ID || !Wholesaler_ID || !Paid_By) {
      throw new Error(
        "Purchase order, wholesaler and logged-in user are required"
      );
    }

    const amount = Math.round(Number(Amount) * 100) / 100;

    if (!Number.isFinite(amount) || amount < 1) {
      throw new Error("Minimum payment amount is Rs. 1");
    }

    // Find purchase order
    const purchaseOrder = await purchase_model.findById(
      Purchase_Order_ID
    );

    if (!purchaseOrder) {
      throw new Error("Purchase order not found");
    }

    // Find wholesaler
    const wholesaler = await whole_model.findById(Wholesaler_ID);

    if (!wholesaler) {
      throw new Error("Wholesaler not found");
    }

    // Check wholesaler and purchase order relation
    if (
      String(purchaseOrder.Wholesaler_ID) !== String(Wholesaler_ID)
    ) {
      throw new Error(
        "Selected wholesaler does not match purchase order"
      );
    }

    // ---------------------------------------------
    // CHECK EXISTING PAYMENT STATUS
    // ---------------------------------------------

    const summary = await getPurchaseOrderPaymentSummary(
      Purchase_Order_ID
    );

    const grandTotal = Number(purchaseOrder.Grand_Total || 0);
    const totalPaid = Number(summary.Total_Paid || 0);
    const pendingAmount = Number(summary.Pending_Amount || 0);

    // 1. Full payment already completed
    if (totalPaid >= grandTotal) {
      throw new Error(
        "Payment is already done for this Purchase Order."
      );
    }

    // 2. Calculate available amount
    const availableAmount =
      grandTotal - totalPaid - pendingAmount;

    // 3. Existing pending payment covers remaining amount
    if (availableAmount <= 0 && pendingAmount > 0) {
      throw new Error(
        "Payment is already pending. Please verify the existing payment first."
      );
    }

    // 4. No available amount
    if (availableAmount <= 0) {
      throw new Error(
        "No available amount for this Purchase Order."
      );
    }

    // 5. Amount validation
    if (amount > availableAmount) {
      throw new Error(
        `Maximum available payment amount is Rs. ${availableAmount.toFixed(2)}`
      );
    }

    // Prepare beneficiary name
    const rawName = String(
      wholesaler.Wholesaler_Name || ""
    ).trim();

    const beneficiaryName = rawName
      .replace(/[^A-Za-z ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!/^[A-Za-z ]{2,100}$/.test(beneficiaryName)) {
      throw new Error(
        "Invalid wholesaler name. Please update wholesaler details."
      );
    }

    // Validate email and mobile
    const email = String(wholesaler.Email || "").trim();

    const mobile = String(
      wholesaler.Mobile_number || ""
    ).replace(/\D/g, "");

    if (!email) {
      throw new Error("Wholesaler email is required");
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      throw new Error("Enter a valid 10 digit mobile number");
    }

    // Validate payment method
    const allowedMethods = [
      "Cash",
      "UPI",
      "Bank Transfer",
      "Cheque",
    ];

    const paymentMethod = allowedMethods.includes(Payment_Method)
      ? Payment_Method
      : "Bank Transfer";

    // Generate unique transaction ID
    const year = new Date().getFullYear();

    const counter = await Counter.findOneAndUpdate(
      { name: `TXN-${year}` },
      { $inc: { seq: 1 } },
      {
        returnDocument: "after",
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    if (!counter) {
      throw new Error("Unable to generate transaction ID");
    }

    const transactionId =
      `TXN_${year}_${String(counter.seq).padStart(6, "0")}`;

    // Save payment as Pending first
    savedPayment = await sellar_paymentmodel.create({
      Purchase_Order_ID,
      Wholesaler_ID,
      Amount: amount,
      Payment_Method: paymentMethod,
      Transaction_ID: transactionId,
      Payment_Status: "Pending",
      Paid_By,
      Notes: Notes || "",
    });

    // console.log("========== PAYMENT SAVE DEBUG ==========");
    // console.log("Database:", sellar_paymentmodel.db.name);
    // console.log("Collection:", sellar_paymentmodel.collection.name);
    // console.log("Saved Payment ID:", savedPayment._id);
    // console.log("Saved Transaction ID:", savedPayment.Transaction_ID);

    const verifySavedPayment =
      await sellar_paymentmodel.findById(savedPayment._id);

    // console.log("MongoDB Verification:", verifySavedPayment);

    // Cashfree configuration
    const { baseUrl, headers } = getCashfreeConfig();

    // Get authorization token
    const token = await getCashfreeToken(baseUrl, headers);

    // Cashgram expiry: 7 days
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 7);

    const linkExpiry =
      `${expiry.getFullYear()}/` +
      `${expiry.getMonth() + 1}/` +
      `${expiry.getDate()}`;

    // Cashgram payload
    const cashgramPayload = {
      cashgramId: transactionId,
      amount,
      name: beneficiaryName,
      email,
      phone: mobile,
      linkExpiry,
      remarks: "Purchase order payment",
      notifyCustomer: 1,
    };

    let response;

    try {
      response = await fetch(
        `${baseUrl}/v1/createCashgram`,
        {
          method: "POST",
          headers: {
            ...headers,
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(cashgramPayload),
        }
      );
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgICAiQ2FzaGdyYW0gbmV0d29yayBlcnJvcjoiLAogICAgICAgIGVycm9yLm1lc3NhZ2UKICAgICAgKQ==__*/;

      return {
        payment: savedPayment,
        cashgramId: transactionId,
        message:
          "Cashgram result is uncertain. Verify Cashfree dashboard before retrying.",
      };
    }

    const cashfreeData = await response.json().catch(() => ({}));

    // console.log("Cashgram HTTP Status:", response.status);
    // console.log("Cashgram Response:", cashfreeData);

    const cashfreeStatus = String(
      cashfreeData.status || ""
    ).toUpperCase();

    // Handle Cashfree errors
    if (!response.ok || cashfreeStatus !== "SUCCESS") {
      if (
        response.status >= 500 ||
        response.status === 409
      ) {
        return {
          payment: savedPayment,
          cashfree: cashfreeData,
          cashgramId: transactionId,
          message:
            "Cashgram creation result is uncertain. Verify before retrying.",
        };
      }

      await sellar_paymentmodel.findByIdAndUpdate(
        savedPayment._id,
        {
          Payment_Status: "Failed",
        }
      );

      throw new Error(
        cashfreeData.message ||
          cashfreeData.message_code ||
          "Cashgram creation failed"
      );
    }

    // Extract Cashgram details
    const cashgramId =
      cashfreeData.data?.cashgramId || transactionId;

    const cashgramLink =
      cashfreeData.data?.cashgramLink ||
      cashfreeData.data?.cashgram_link ||
      cashfreeData.cashgramLink ||
      cashfreeData.cashgram_link ||
      "";

    const referenceId = cashfreeData.data?.referenceId;

    const cashgramStatus =
      cashfreeData.data?.cashgramStatus ||
      cashfreeData.data?.status ||
      "ACTIVE";

    // Save Cashfree details in MongoDB
    const updatedPayment =
      await sellar_paymentmodel.findByIdAndUpdate(
        savedPayment._id,
        {
          Cashgram_ID: cashgramId,
          Cashgram_Link: cashgramLink,

          Cashfree_Reference_ID:
            referenceId !== undefined
              ? String(referenceId)
              : undefined,

          Cashgram_Status: cashgramStatus,
          Payment_Status: "Pending",
        },
        {
          new: true,
          runValidators: true,
        }
      );

    // console.log("========== CASHGRAM SAVED ==========");
    // console.log("Cashgram ID:", updatedPayment.Cashgram_ID);
    // console.log("Cashgram Link:", updatedPayment.Cashgram_Link);
    // console.log(
//       "Reference ID:",
//       updatedPayment.Cashfree_Reference_ID
//     );
    // console.log(
//       "Cashgram Status:",
//       updatedPayment.Cashgram_Status
//     );

    return {
      payment: updatedPayment,
      cashfree: cashfreeData,
      cashgramId,
      cashgramLink,
      referenceId,
      message: cashgramLink
        ? "Cashgram created and details saved successfully"
        : "Cashgram created, but link was not returned",
    };

  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ3JlYXRlIFBheW1lbnQgRXJyb3I6IiwgZXJyb3IubWVzc2FnZSk=__*/;
    throw new Error(error.message);
  }
}


// --------------------------------------------------
// 2. VERIFY CASHFREE CASHGRAM STATUS
// --------------------------------------------------

export async function verifyCashfreePayout(paymentId) {
  try {
    const { baseUrl, headers } = getCashfreeConfig();

    const payment = await sellar_paymentmodel.findById(paymentId);

    if (!payment) {
      throw new Error("Payment not found");
    }

    const cashgramId =
      payment.Cashgram_ID || payment.Transaction_ID;

    if (!cashgramId) {
      throw new Error("Cashgram ID not found");
    }

    // Do not downgrade an already successful payment
    if (payment.Payment_Status === "Success") {
      return {
        payment,
        message: "Payment is already successful",
      };
    }

    // Get Cashfree authorization token
    const token = await getCashfreeToken(baseUrl, headers);

    // Check Cashgram status
    const response = await fetch(
      `${baseUrl}/v1/getCashgramStatus?cashgramId=${encodeURIComponent(
        cashgramId
      )}`,
      {
        method: "GET",
        headers: {
          ...headers,
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const cashfreeData = await response.json().catch(() => ({}));

    // console.log(
//       "Cashgram Verify HTTP Status:",
//       response.status
//     );

    // console.log(
//       "Cashgram Verify Response:",
//       cashfreeData
//     );

    if (!response.ok) {
      throw new Error(
        cashfreeData.message ||
          "Unable to verify Cashgram status"
      );
    }

    const cashgramStatus =
      cashfreeData.data?.cashgramStatus ||
      cashfreeData.data?.status ||
      cashfreeData.cashgramStatus ||
      cashfreeData.status;

    if (!cashgramStatus) {
      throw new Error(
        "Cashgram status missing in Cashfree response"
      );
    }

    // REDEEMED does not mean final bank transfer success
    const paymentStatus = mapCashgramStatus(cashgramStatus);

    // Update Cashgram and Payment status
    const updatedPayment =
      await sellar_paymentmodel.findByIdAndUpdate(
        payment._id,
        {
          Cashgram_Status: cashgramStatus,
          Payment_Status: paymentStatus,
        },
        {
          new: true,
          runValidators: true,
        }
      );

    // console.log("========== CASHGRAM VERIFY UPDATE ==========");
    // console.log("Cashgram Status:", cashgramStatus);
    // console.log(
//       "Payment Status:",
//       updatedPayment.Payment_Status
//     );

    return {
      payment: updatedPayment,
      cashfree: cashfreeData,
      cashgramStatus,
      message:
        `Cashgram status: ${cashgramStatus}. ` +
        `Payment status: ${paymentStatus}. ` +
        "Final bank transfer status must be checked separately.",
    };

  } catch (error) {
    void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigKICAgICAgIlZlcmlmeSBDYXNoZ3JhbSBFcnJvcjoiLAogICAgICBlcnJvci5tZXNzYWdlCiAgICAp__*/;

    throw new Error(error.message);
  }
}

// --------------------------------------------------
// 3. VIEW ALL WHOLESALER PAYMENTS
// --------------------------------------------------

export async function ViewSellarPayment() {
  const result = await sellar_paymentmodel
    .find()
    .populate(
      "Purchase_Order_ID",
      "PO_Number Total_Paid Remaining_Amount Payment_Status Products Subtotal Tax Grand_Total Order_Date Expected_Delivery_Date Status"
    )
    .populate(
      "Wholesaler_ID",
      "Wholesaler_Name Company_Name Contact_person Mobile_number Email Address GST_Number status"
    )
    .populate("Paid_By", "name username")
    .sort({ createdAt: -1 });

  return result;
}

// --------------------------------------------------
// 4. MANUAL PAYMENT STATUS UPDATE
// --------------------------------------------------

export async function updatepaymentstatus(id, status) {
  try {
    if (!["Pending", "Success", "Failed"].includes(status)) {
      throw new Error("Invalid payment status");
    }

    const payment = await sellar_paymentmodel.findById(id);

    if (!payment) {
      throw new Error("Payment not found");
    }

    // Cashfree payment status must not be changed manually
    if (payment.Transaction_ID) {
      throw new Error(
        "Cashfree payment status must be updated through Cashfree verification"
      );
    }

    // Never manually mark payment as Success
    if (status === "Success") {
      throw new Error(
        "Payment can only be marked Success after verified transfer confirmation"
      );
    }

    const result = await sellar_paymentmodel.findByIdAndUpdate(
      id,
      {
        Payment_Status: status,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return result;

  } catch (error) {
    throw new Error(error.message);
  }
}

// --------------------------------------------------
// 5. GET PAYMENTS BY WHOLESALER ID
// --------------------------------------------------

export async function getpaymentbywholid(id) {
  try {
    const wholesaler = await whole_model.findById(id);

    if (!wholesaler) {
      throw new Error("Wholesaler not found");
    }

    const purchaseOrders = await purchase_model.find({
      Wholesaler_ID: id,
      Status: {
        $in: [
          "Ordered",
          "Partially Received",
          "Received",
          "Draft",
        ],
      },
    });

    const allOrders = await Promise.all(
      purchaseOrders.map(async (order) => {
        const summary = await getPurchaseOrderPaymentSummary(
          order._id
        );

        const grandTotal = Number(order.Grand_Total || 0);

        const remainingAmount = Math.max(
          0,
          grandTotal - summary.Total_Paid
        );

        const availableToCreate = Math.max(
          0,
          grandTotal -
            summary.Total_Paid -
            summary.Pending_Amount
        );

        return {
          ...order.toObject(),

          Total_Paid: summary.Total_Paid,

          Remaining_Amount: remainingAmount,

          Pending_Amount: summary.Pending_Amount,

          Available_To_Create: availableToCreate,

          Payment_Status:
            summary.Total_Paid === 0
              ? "Unpaid"
              : remainingAmount > 0
                ? "Partially Paid"
                : "Paid",
        };
      })
    );

    return {
      wholesaler,
      orders: allOrders,
    };

  } catch (error) {
    throw new Error(error.message);
  }
}
