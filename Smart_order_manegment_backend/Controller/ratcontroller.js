import {Addrating , Deletereview , GetMyReviews, GetProductReviews , GetallReviewBydAdmin ,Getsinglereviewapibyadmin , UpdateReview , deleteadminreview ,updatereviewstatus} from "../Model_API/ratapi.js"



// 1. Add Review (Customer)
export async function AddReviewController(req, res) {
  try {
    const userid = req.user.user_id;

    const result = await Addrating(userid, req.body);

    return res.status(201).json({
      message: "Review added successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 2. Get Product Reviews (Customer)
export async function GetProductReviewsController(req, res) {
  try {
    const { productId } = req.params;

    const result = await GetProductReviews(productId, req.query);

    return res.status(200).json({
      message: "Product reviews fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 3. Get My Reviews (Customer)
export async function GetMyReviewsController(req, res) {
  try {
    const userid = req.user.user_id;

    const result = await GetMyReviews(userid, req.query);

    return res.status(200).json({
      message: "Your reviews fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 4. Update Review (Customer)
export async function UpdateReviewController(req, res) {
  try {
    const userid = req.user.user_id;
    const { id } = req.params;

    const result = await UpdateReview(id, userid, req.body);

    return res.status(200).json({
      message: "Review updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 5. Delete Review (Customer)
export async function DeleteReviewController(req, res) {
  try {
    const userid = req.user.user_id;
    const { id } = req.params;

    const result = await Deletereview(id, userid);

    return res.status(200).json({
      message: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 6. Get All Reviews (Admin)
export async function GetAllReviewsAdminController(req, res) {
  try {
    const result = await GetallReviewBydAdmin();

    return res.status(200).json({
      message: "All reviews fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 7. Get Single Review (Admin)
export async function GetSingleReviewAdminController(req, res) {
  try {
    const { id } = req.params;

    const result = await Getsinglereviewapibyadmin(id);

    return res.status(200).json({
      message: "Review details fetched successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 8. Update Review Status (Admin)
export async function UpdateReviewStatusAdminController(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await updatereviewstatus(id, status);

    return res.status(200).json({
      message: "Review status updated successfully",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}

// 9. Delete Review (Admin)
export async function DeleteReviewAdminController(req, res) {
  try {
    const { id } = req.params;

    const result = await deleteadminreview(id);

    return res.status(200).json({
      message: result,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
}
