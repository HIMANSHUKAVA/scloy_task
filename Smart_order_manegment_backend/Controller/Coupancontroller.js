import {
  AddCoupan,
  ApplyCoupan,
  CoupanById,
  CoupanUsageDetails,
  DeleteCoupan,
  RemoveCoupan,
  UpdateCoupan,
  UpdateCoupanUsage,
  UpdateStatus,
  viewcoupans,
} from "../Model_API/coupanapi.js";

// 1. Add Coupon
export async function AddCoupanController(req, res) {
  try {
    const result = await AddCoupan(req.body);

    return res.status(201).json({
      success: true,
      message: "Coupon added successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 2. Get All Coupons
export async function GetAllCoupanController(req, res) {
  try {
    const result = await viewcoupans();

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 3. Get Coupon By ID
export async function GetCoupanByIdController(req, res) {
  try {
    const result = await CoupanById(req.params.id);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 4. Update Coupon
export async function UpdateCoupanController(req, res) {
  try {
    const result = await UpdateCoupan(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 5. Activate / Deactivate Coupon
export async function ChangeCoupanStatusController(req, res) {
  try {
    const { status } = req.body;

    const result = await UpdateStatus(req.params.id, status);

    return res.status(200).json({
      success: true,
      message: "Coupon status updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 6. Delete Coupon
export async function DeleteCoupanController(req, res) {
  try {
    const result = await DeleteCoupan(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 7. Get Coupon Usage Details
export async function CoupanUsageController(req, res) {
  try {
    const result = await CoupanUsageDetails(req.params.id);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 8. Apply Coupon
export async function ApplyCoupanController(req, res) {
  try {
    const { coupancode, orderid } = req.body;
    const userid = req.user.user_id;

    const result = await ApplyCoupan(coupancode, userid, orderid);

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 9. Remove Coupon
export async function RemoveCoupanController(req, res) {
  try {
    const orderid = req.params.orderid;
    const userid = req.user.user_id;

    const result = await RemoveCoupan(userid, orderid);

    return res.status(200).json({
      success: true,
      message: "Coupon removed successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}