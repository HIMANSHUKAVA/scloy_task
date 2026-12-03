import {
  ViewSellarPayment,
  createpayment,
  getpaymentbywholid,
  updatepaymentstatus,
} from "../Model_API/sellarpayment.js";

// 1. Create Payment
export async function CreateSellarPayment(req, resp) {
  try {
    const result = await createpayment(req.body);

    return resp.status(201).json({
      message: "Payment Created Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(400).json({
      message: error.message,
    });
  }
}

// 2. View All Payments
export async function ViewAllSellarPayment(req, resp) {
  try {
    const result = await ViewSellarPayment();

    return resp.status(200).json({
      message: "Payment Details Fetched Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(500).json({
      message: error.message,
    });
  }
}

// 3. Get Payment by Wholesaler ID
export async function GetPaymentByWholesaler(req, resp) {
  try {
    const { id } = req.params;

    const result = await getpaymentbywholid(id);

    return resp.status(200).json({
      message: "Wholesaler Pending Payments Fetched Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(400).json({
      message: error.message,
    });
  }
}

// 4. Update Payment Status
export async function UpdateSellarPaymentStatus(req, resp) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await updatepaymentstatus(id, status);

    return resp.status(200).json({
      message: "Payment Status Updated Successfully",
      data: result,
    });
  } catch (error) {
    return resp.status(400).json({
      message: error.message,
    });
  }
}
