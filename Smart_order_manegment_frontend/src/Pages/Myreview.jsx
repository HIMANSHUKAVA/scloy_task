
import React, { useCallback, useEffect, useState } from "react";
import Drawers1 from "../Component/Drawers1";
import PageHeader from "../ReuseComponent/PageHeader";
import axios from "axios";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Rating from "@mui/material/Rating";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Pagination from "@mui/material/Pagination";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import Paper from "@mui/material/Paper";

import RateReviewIcon from "@mui/icons-material/RateReview";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";

export default function Myreview() {
  const base_url = import.meta.env.VITE_API_URL;

  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);

  const [openEdit, setOpenEdit] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [saving, setSaving] = useState(false);

  const [review, setReview] = useState({
    rating: 0,
    reviewTitle: "",
    reviewDescription: "",
  });

  // Fetch My Reviews
  const getMyReviews = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const res = await axios.get(`${base_url}/rating/myreviews`, {
          params: {
            page,
            limit: 5,
          },
          withCredentials: true,
        });

        const responseData = res.data.data;

        setdeta(responseData.reviews || []);
        setTotalPages(responseData.totalPages || 1);

        setTotalReviews(
          responseData.totalReviews ?? responseData.totalreview ?? 0
        );
      } catch (error) {
        // console.log("My Reviews Error:", error.response?.data || error);

        Swal.fire({
          icon: "error",
          title: "Failed to load reviews",
          text: error.response?.data?.message || "Something went wrong",
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [base_url, page]
  );

  useEffect(() => {
    getMyReviews();
  }, [getMyReviews]);

  // Open Edit Dialog
  const handleEdit = (item) => {
    setSelectedReview(item);

    setReview({
      rating: item.rating,
      reviewTitle: item.reviewTitle || "",
      reviewDescription: item.reviewDescription || "",
    });

    setOpenEdit(true);
  };

  // Input Change
  const handleChange = (e) => {
    setReview({
      ...review,
      [e.target.name]: e.target.value,
    });
  };

  // Update Review
  const handleUpdate = async () => {
    if (!review.rating) {
      Swal.fire("Rating Required", "Please select a rating", "warning");
      return;
    }

    if (!review.reviewTitle.trim()) {
      Swal.fire("Title Required", "Please enter review title", "warning");
      return;
    }

    try {
      setSaving(true);

      const res = await axios.put(
        `${base_url}/rating/update/review/${selectedReview._id}`,
        {
          rating: Number(review.rating),
          reviewTitle: review.reviewTitle.trim(),
          reviewDescription: review.reviewDescription.trim(),
        },
        {
          withCredentials: true,
        }
      );

      Swal.fire({
        icon: "success",
        title: "Review Updated!",
        text: res.data.message || "Your review has been updated.",
        timer: 1500,
        showConfirmButton: false,
      });

      setOpenEdit(false);
      setSelectedReview(null);

      getMyReviews(true);
    } catch (error) {
      // console.log("Update Review Error:", error.response?.data || error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || "Unable to update review",
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete Review
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Review?",
      text: "Are you sure you want to delete this review? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${base_url}/rating/delete/review/${id}`, {
        withCredentials: true,
      });

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Your review has been deleted.",
        timer: 1500,
        showConfirmButton: false,
      });

      if (deta.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        getMyReviews(true);
      }
    } catch (error) {
      // console.log("Delete Review Error:", error.response?.data || error);

      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: error.response?.data?.message || "Unable to delete review",
      });
    }
  };

  // Date Format
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Product Image URL
  const getProductImage = (item) => {
    const imagePath = item.productId?.productImage;

    if (!imagePath) return "";

    return `${base_url}${imagePath}`;
  };

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fc",
          pt: { xs: 10, md: 12 },
          px: { xs: 2, sm: 3, md: 4 },
          pb: 6,
        }}
      >
        <PageHeader
          backPath="/home"
          breadcrumbs={[
            { label: "Dashboard", path: "/home" },
            { label: "My Reviews" },
          ]}
        />

        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            mb: 4,
            mt: 3,
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center" }} spacing={2}>
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: 3,
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 20px rgba(99,102,241,0.25)",
              }}
            >
              <RateReviewIcon sx={{ fontSize: 36, color: "#fff" }} />
            </Box>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172033"
                sx={{ fontSize: { xs: 25, md: 32 } }}
              >
                My Reviews
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Your feedback helps other customers make better decisions.
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="contained"
            startIcon={
              refreshing ? (
                <CircularProgress size={17} color="inherit" />
              ) : (
                <RefreshIcon />
              )
            }
            disabled={refreshing}
            onClick={() => getMyReviews(true)}
            sx={{
              bgcolor: "#6366f1",
              borderRadius: 2,
              px: 2.5,
              py: 1.2,
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": {
                bgcolor: "#4f46e5",
                boxShadow: "0 5px 15px rgba(99,102,241,0.25)",
              },
            }}
          >
            Refresh
          </Button>
        </Stack>

        {/* Statistics */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            mb: 3,
            borderRadius: 3,
            border: "1px solid #e8eaf2",
            display: "flex",
            alignItems: "center",
            gap: 2,
            maxWidth: 300,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              bgcolor: "#eef2ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StarRoundedIcon sx={{ color: "#6366f1", fontSize: 28 }} />
          </Box>

          <Box>
            <Typography color="text.secondary" fontSize={13}>
              Total Reviews
            </Typography>

            <Typography variant="h5" fontWeight={800} color="#172033">
              {totalReviews}
            </Typography>
          </Box>
        </Paper>

        {/* Reviews List */}
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 10,
            }}
          >
            <CircularProgress sx={{ color: "#6366f1" }} />
          </Box>
        ) : deta.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              textAlign: "center",
              py: 8,
              px: 2,
              borderRadius: 3,
              border: "1px solid #e8eaf2",
            }}
          >
            <RateReviewIcon
              sx={{ fontSize: 65, color: "#c7c9d6", mb: 2 }}
            />

            <Typography variant="h5" fontWeight={700}>
              No Reviews Yet
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Your product reviews will appear here.
            </Typography>

            <Button
              variant="contained"
              href="/home"
              sx={{
                mt: 3,
                bgcolor: "#6366f1",
                textTransform: "none",
              }}
            >
              Explore Products
            </Button>
          </Paper>
        ) : (
          <Stack spacing={2.5}>
            {deta.map((item) => (
              <Card
                key={item._id}
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: "1px solid #e8eaf2",
                  transition: "0.25s",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 10px 30px rgba(15,23,42,0.07)",
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{
                      alignItems: { xs: "flex-start", sm: "center" },
                    }}
                  >
                    {/* Product Image */}
                    <Box
                      sx={{
                        width: { xs: "100%", sm: 110 },
                        minWidth: { sm: 110 },
                        height: 110,
                        borderRadius: 2.5,
                        bgcolor: "#f8faff",
                        border: "1px solid #e8eaf2",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {getProductImage(item) ? (
                        <CardMedia
                          component="img"
                          image={getProductImage(item)}
                          alt={item.productId?.productName || "Product"}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            p: 1,
                          }}
                        />
                      ) : (
                        <RateReviewIcon
                          sx={{ fontSize: 40, color: "#6366f1" }}
                        />
                      )}
                    </Box>

                    {/* Review Details */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="h6"
                        fontWeight={800}
                        color="#172033"
                      >
                        {item.productId?.productName || "Product"}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.3 }}
                      >
                        SKU: {item.productId?.sku || "N/A"}
                        {" • "}
                        ₹
                        {Number(
                          item.productId?.price || 0
                        ).toLocaleString("en-IN")}
                      </Typography>

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ mt: 1, alignItems: "center" }}
                      >
                        <Rating
                          value={Number(item.rating) || 0}
                          readOnly
                          size="medium"
                        />

                        <Typography
                          fontWeight={700}
                          color="#475569"
                          fontSize={14}
                        >
                          {item.rating}/5
                        </Typography>
                      </Stack>

                      <Typography
                        variant="subtitle1"
                        fontWeight={700}
                        sx={{ mt: 1, color: "#263247" }}
                      >
                        {item.reviewTitle}
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 0.5,
                          lineHeight: 1.7,
                          overflowWrap: "anywhere",
                        }}
                      >
                        {item.reviewDescription ||
                          "No description provided."}
                      </Typography>

                      <Stack
                        direction="row"
                        spacing={0.8}
                        sx={{ mt: 1.5, alignItems: "center" }}
                      >
                        <CalendarMonthOutlinedIcon
                          sx={{ fontSize: 17, color: "#64748b" }}
                        />

                        <Typography fontSize={13} color="text.secondary">
                          {formatDate(item.createdAt)}
                        </Typography>
                      </Stack>
                    </Box>

                    {/* Status & Actions */}
                    <Stack
                      spacing={2}
                      sx={{
                        minWidth: { sm: 125 },
                        alignItems: {
                          xs: "flex-start",
                          sm: "flex-end",
                        },
                      }}
                    >
                      <Chip
                        icon={
                          item.reviewStatus === "Visible" ? (
                            <CheckCircleOutlineIcon />
                          ) : (
                            <VisibilityOffOutlinedIcon />
                          )
                        }
                        label={item.reviewStatus}
                        size="small"
                        sx={{
                          borderRadius: 2,
                          bgcolor:
                            item.reviewStatus === "Visible"
                              ? "#dcfce7"
                              : "#f1f5f9",
                          color:
                            item.reviewStatus === "Visible"
                              ? "#15803d"
                              : "#64748b",
                          "& .MuiChip-icon": {
                            color: "inherit",
                          },
                        }}
                      />

                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Edit Review">
                          <IconButton
                            onClick={() => handleEdit(item)}
                            sx={{
                              bgcolor: "#eef2ff",
                              color: "#6366f1",
                              borderRadius: 2,
                              "&:hover": {
                                bgcolor: "#e0e7ff",
                              },
                            }}
                          >
                            <EditIcon />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete Review">
                          <IconButton
                            onClick={() => handleDelete(item._id)}
                            sx={{
                              bgcolor: "#fef2f2",
                              color: "#dc2626",
                              borderRadius: 2,
                              "&:hover": {
                                bgcolor: "#fee2e2",
                              },
                            }}
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <Stack sx={{ alignItems: "center", mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(e, value) => setPage(value)}
              color="primary"
              shape="rounded"
              sx={{
                "& .MuiPaginationItem-root.Mui-selected": {
                  bgcolor: "#6366f1",
                  color: "#fff",
                  "&:hover": {
                    bgcolor: "#4f46e5",
                  },
                },
              }}
            />
          </Stack>
        )}

        {/* Edit Review Dialog */}
        <Dialog
          open={openEdit}
          onClose={() => !saving && setOpenEdit(false)}
          fullWidth
          maxWidth="sm"
          slotProps={{
            paper: {
              sx: {
                borderRadius: 3,
                p: { xs: 1, sm: 1.5 },
              },
            },
          }}
        >
          <DialogTitle>
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ alignItems: "center" }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  bgcolor: "#eef2ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <EditIcon sx={{ color: "#6366f1" }} />
              </Box>

              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Edit Your Review
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Update your product feedback
                </Typography>
              </Box>
            </Stack>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 3 }}>
            <Stack spacing={2.5}>
              <Box>
                <Typography fontWeight={700} mb={1}>
                  Your Rating
                </Typography>

                <Rating
                  size="large"
                  value={Number(review.rating)}
                  onChange={(e, newValue) =>
                    setReview({
                      ...review,
                      rating: newValue || 0,
                    })
                  }
                />
              </Box>

              <TextField
                fullWidth
                label="Review Title"
                name="reviewTitle"
                value={review.reviewTitle}
                onChange={handleChange}
                placeholder="Enter review title"
              />

              <TextField
                fullWidth
                multiline
                minRows={4}
                label="Review Description"
                name="reviewDescription"
                value={review.reviewDescription}
                onChange={handleChange}
                placeholder="Write your feedback..."
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setOpenEdit(false)}
              disabled={saving}
              sx={{
                color: "#64748b",
                textTransform: "none",
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleUpdate}
              disabled={saving}
              sx={{
                bgcolor: "#6366f1",
                px: 3,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 700,
                "&:hover": {
                  bgcolor: "#4f46e5",
                },
              }}
            >
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Update Review"
              )}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Drawers1>
  );
}
