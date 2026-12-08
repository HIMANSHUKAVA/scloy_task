
import {
  createpayment,
  verifyCashfreePayout,
  ViewSellarPayment,
  updatepaymentstatus,
  getpaymentbywholid,
} from "../Model_API/sellarpayment.js";

// --------------------------------------------------
// 1. CREATE PAYMENT
// --------------------------------------------------

export async function createpayments(req, res) {
  try {
    const paidBy =
      req.user?.user_id ||
      req.user?._id ||
      req.user?.id;

    if (!paidBy) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const result = await createpayment({
      ...req.body,
      Paid_By: paidBy,
    });

    return res.status(201).json({
      success: true,
      data: result,
      message: result.message,
    });

  } catch (error) {
    console.error("Create Payment Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// --------------------------------------------------
// 2. VIEW ALL PAYMENTS
// --------------------------------------------------

export async function ViewAllSellarPayment(req, res) {
  try {
    const result = await ViewSellarPayment();

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error("View Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// --------------------------------------------------
// 3. UPDATE PAYMENT STATUS
// --------------------------------------------------

export async function UpdateSellarPaymentStatus(req, res) {
  try {
    const { Payment_Status } = req.body;

    if (!Payment_Status) {
      return res.status(400).json({
        success: false,
        message: "Payment status is required",
      });
    }

    const result = await updatepaymentstatus(
      req.params.id,
      Payment_Status
    );

    return res.status(200).json({
      success: true,
      data: result,
      message: "Payment status updated",
    });

  } catch (error) {
    console.error("Update Payment Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// --------------------------------------------------
// 4. GET PAYMENTS BY WHOLESALER
// --------------------------------------------------

export async function GetPaymentByWholesaler(req, res) {
  try {
    const result = await getpaymentbywholid(req.params.id);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error) {
    console.error("Wholesaler Payment Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// --------------------------------------------------
// 5. VERIFY CASHFREE CASHGRAM
// --------------------------------------------------

export async function InitialCashfree(req, res) {
  try {
    const result = await verifyCashfreePayout(req.params.id);

    return res.status(200).json({
      success: true,
      data: result,
      message: result.message,
    });

  } catch (error) {
    console.error("Cashfree Verification Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
