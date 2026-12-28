
import React, { useEffect, useMemo, useState } from "react";
import Drawers1 from "../Component/Drawers1";
import { useParams, useNavigate } from "react-router-dom";
import api from "../axiosInstance";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Radio from "@mui/material/Radio";
import CircularProgress from "@mui/material/CircularProgress";
import Chip from "@mui/material/Chip";

import PageHeader from "../ReuseComponent/PageHeader";

import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SendOutlinedIcon from "@mui/icons-material/Send";
import ReplayIcon from "@mui/icons-material/Replay";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function Returnform() {
  const { id } = useParams();
  const navigate = useNavigate();

  // =========================
  // STATES
  // =========================

  const [orderdeta, setorderdeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [requestType, setRequestType] = useState("Return");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);

  // =========================
  // PRODUCT HELPERS
  // =========================

  const getProductId = (item) => {
    return String(item.productId?._id || item.productId || "");
  };

  const products = orderdeta?.products || [];

  const currentProduct =
    products.find(
      (item) => getProductId(item) === String(selectedProduct)
    ) || null;

  const getProductName = (item) => {
    return (
      item.name ||
      item.productName ||
      item.Product_ID?.productName ||
      item.Product_ID?.name ||
      item.product?.productName ||
      item.product?.name ||
      "Product"
    );
  };

  const getProductPrice = (item) => {
    return Number(
      item.price ||
        item.Price ||
        item.Product_ID?.price ||
        item.product?.price ||
        0
    );
  };

  const getProductImage = (item) => {
    return (
      item.image ||
      item.productImage ||
      item.Product_ID?.productImage ||
      item.Product_ID?.image ||
      item.product?.productImage ||
      item.product?.image ||
      ""
    );
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    return `http://localhost:5600${
      image.startsWith("/") ? image : `/${image}`
    }`;
  };

  // =========================
  // FETCH SINGLE ORDER
  // =========================

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);

        const res = await api.get(`/order/user/single-order/${id}`);

        const data = res.data?.deta || res.data?.data;

        if (!data) {
          throw new Error("Order details not found");
        }

        setorderdeta(data);

        const orderProducts = data.products || [];

        if (orderProducts.length > 0) {
          setSelectedProduct(getProductId(orderProducts[0]));
        }
      } catch (error) {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkZldGNoIE9yZGVyIEVycm9yOiIsIGVycm9yKQ==__*/;

        Swal.fire({
          icon: "error",
          title: "Order Not Found",
          text:
            error.response?.data?.message ||
            error.message ||
            "Unable to fetch order details.",
          confirmButtonColor: "#4f46e5",
        });
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

  // =========================
  // IMAGE PREVIEW
  // =========================

  const imagePreviews = useMemo(() => {
    return images.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
  }, [images]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach((item) => {
        URL.revokeObjectURL(item.url);
      });
    };
  }, [imagePreviews]);

  // =========================
  // IMAGE VALIDATION
  // =========================

  const handleImageUpload = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
    ];

    const validFiles = [];
    const errors = [];

    selectedFiles.forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        errors.push(
          `${file.name}: Only JPG and PNG images are allowed.`
        );
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        errors.push(
          `${file.name}: Image size must be below 5MB.`
        );
        return;
      }

      validFiles.push(file);
    });

    const remainingSlots = 5 - images.length;
    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      errors.push("Maximum 5 images can be uploaded.");
    }

    if (filesToAdd.length > 0) {
      setImages((prev) => [...prev, ...filesToAdd]);
    }

    event.target.value = "";

    if (errors.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Image Validation",
        text: errors.join("\n"),
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // =========================
  // FORM VALIDATION
  // =========================

  const validateForm = () => {
    if (!orderdeta) {
      Swal.fire(
        "Error",
        "Order details are not available.",
        "error"
      );
      return false;
    }

    if (!selectedProduct || !currentProduct) {
      Swal.fire({
        icon: "warning",
        title: "Select Product",
        text: "Please select a product for your return request.",
        confirmButtonColor: "#4f46e5",
      });
      return false;
    }

    if (!["Return", "Replacement"].includes(requestType)) {
      Swal.fire(
        "Invalid Request",
        "Select a valid request type.",
        "warning"
      );
      return false;
    }

    if (!reason.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Reason Required",
        text: "Please select a reason for your return.",
        confirmButtonColor: "#4f46e5",
      });
      return false;
    }

    if (!description.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Description Required",
        text: "Please enter the reason in the description.",
        confirmButtonColor: "#4f46e5",
      });
      return false;
    }

    if (description.trim().length < 10) {
      Swal.fire({
        icon: "warning",
        title: "Description Too Short",
        text: "Please enter at least 10 characters.",
        confirmButtonColor: "#4f46e5",
      });
      return false;
    }

    if (description.trim().length > 500) {
      Swal.fire(
        "Invalid Description",
        "Maximum 500 characters allowed.",
        "warning"
      );
      return false;
    }

    if (images.length > 5) {
      Swal.fire(
        "Image Limit",
        "Maximum 5 images are allowed.",
        "warning"
      );
      return false;
    }

    return true;
  };

  // =========================
  // SUBMIT RETURN REQUEST
  // =========================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("Order_Id", id);
      formData.append("Product_Id", selectedProduct);
      formData.append("Request_Type", requestType);
      formData.append("Reason", reason);
      formData.append("Description", description.trim());

      images.forEach((file) => {
        formData.append("images", file);
      });

      const res = await api.post("/r/api/add", formData);

      await Swal.fire({
        icon: "success",
        title: "Request Submitted!",
        text:
          res.data?.message ||
          "Your return request has been submitted successfully.",
        confirmButtonColor: "#4f46e5",
      });

      navigate("/user/myorder");
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coCiAgICAgICAgIlJldHVybiBSZXF1ZXN0IEVycm9yOiIsCiAgICAgICAgZXJyb3IucmVzcG9uc2U/LmRhdGEgfHwgZXJyb3IKICAgICAgKQ==__*/;

      Swal.fire({
        icon: "error",
        title: "Request Failed",
        text:
          error.response?.data?.message ||
          "Unable to submit your return request. Please try again.",
        confirmButtonColor: "#d33",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // LOADING UI
  // =========================

  if (loading) {
    return (
      <Drawers1>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CircularProgress />
        </Box>
      </Drawers1>
    );
  }

  // =========================
  // MAIN UI
  // =========================

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          maxWidth: 1500,
          mx: "auto",
          bgcolor: "#f5f7fc",
          px: { xs: 1.5, sm: 2.5, md: 4 },
          py: 3,
          pt: { xs: 8, md: 9 },
          boxSizing: "border-box",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          backPath="/user/myorder"
          breadcrumbs={[
            { label: "My Order", path: "/user/myorder" },
            { label: "Return / Refund Request" },
          ]}
        />

        {/* PAGE HEADING */}

        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
            mt: 3,
            mb: 3,
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 3,
              bgcolor: "#e9e7ff",
              color: "#4f46e5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AssignmentReturnIcon sx={{ fontSize: 29 }} />
          </Box>

          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                fontSize: { xs: 23, md: 30 },
                color: "#15172e",
              }}
            >
              Return / Refund Request
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              Raise a return or replacement request for your order.
            </Typography>
          </Box>
        </Stack>

        {/* MAIN GRID */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 1.65fr) minmax(300px, 0.9fr)",
            },
            gap: 3,
            alignItems: "start",
          }}
        >
          {/* LEFT FORM */}

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 4,
              border: "1px solid #e5e7f2",
              boxShadow: "0 8px 30px rgba(31, 41, 90, 0.05)",
            }}
          >
            {/* ORDER DETAILS */}

            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: "center" }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 3,
                  bgcolor: "#eeedff",
                  color: "#4f46e5",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <ShoppingBagOutlinedIcon />
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={800} fontSize={18}>
                  Order Details
                </Typography>

                <Typography fontWeight={600} color="#30334b">
                  Order #{orderdeta?.orderNumber || id}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Placed on:{" "}
                  {orderdeta?.createdAt
                    ? new Date(
                        orderdeta.createdAt
                      ).toLocaleDateString("en-IN")
                    : "N/A"}
                </Typography>
              </Box>

              <Chip
                icon={<CheckCircleIcon />}
                label={orderdeta?.orderStatus || "Order"}
                sx={{
                  bgcolor: "#dcfce7",
                  color: "#15803d",
                  fontWeight: 700,
                  "& .MuiChip-icon": {
                    color: "#15803d",
                  },
                }}
              />
            </Stack>

            <Divider sx={{ my: 3 }} />

            <form onSubmit={handleSubmit}>
              {/* SELECT PRODUCT */}

              <Typography fontWeight={700} sx={{ mb: 1 }}>
                Select Product{" "}
                <Box component="span" sx={{ color: "error.main" }}>
                  *
                </Box>
              </Typography>

              <TextField
                select
                fullWidth
                value={selectedProduct}
                onChange={(e) =>
                  setSelectedProduct(e.target.value)
                }
                disabled={products.length === 0}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    bgcolor: "#fff",
                  },
                }}
              >
                {products.map((item, index) => (
                  <MenuItem
                    key={getProductId(item) || index}
                    value={getProductId(item)}
                  >
                    {getProductName(item)} — ₹
                    {getProductPrice(item).toLocaleString("en-IN")}
                  </MenuItem>
                ))}
              </TextField>

              {/* REQUEST TYPE */}

              <Typography
                fontWeight={700}
                sx={{ mt: 3, mb: 1.5 }}
              >
                Request Type{" "}
                <Box component="span" sx={{ color: "error.main" }}>
                  *
                </Box>
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                  },
                  gap: 2,
                }}
              >
                {[
                  {
                    value: "Return",
                    title: "Return",
                    subtitle: "Get a refund",
                    icon: <ReplayIcon />,
                  },
                  {
                    value: "Replacement",
                    title: "Replacement",
                    subtitle: "Get a new product",
                    icon: <SwapHorizIcon />,
                  },
                ].map((option) => (
                  <Paper
                    key={option.value}
                    onClick={() =>
                      setRequestType(option.value)
                    }
                    elevation={0}
                    sx={{
                      p: 1.5,
                      borderRadius: 2.5,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      border:
                        requestType === option.value
                          ? "1.5px solid #6654e8"
                          : "1px solid #e0e3ed",
                      bgcolor:
                        requestType === option.value
                          ? "#f4f2ff"
                          : "#fff",
                      "&:hover": {
                        borderColor: "#6654e8",
                      },
                    }}
                  >
                    <Radio
                      checked={requestType === option.value}
                      sx={{
                        color: "#6654e8",
                        "&.Mui-checked": {
                          color: "#6654e8",
                        },
                      }}
                    />

                    <Box sx={{ color: "#5845d6", display: "flex" }}>
                      {option.icon}
                    </Box>

                    <Box>
                      <Typography fontWeight={700}>
                        {option.title}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {option.subtitle}
                      </Typography>
                    </Box>
                  </Paper>
                ))}
              </Box>

              {/* REASON */}

              <Typography
                fontWeight={700}
                sx={{ mt: 3, mb: 1 }}
              >
                Reason for Return{" "}
                <Box component="span" sx={{ color: "error.main" }}>
                  *
                </Box>
              </Typography>

              <TextField
                select
                fullWidth
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    bgcolor: "#fff",
                  },
                }}
              >
                <MenuItem value="Defective Product">
                  Defective Product
                </MenuItem>

                <MenuItem value="Wrong Product Delivered">
                  Wrong Product Delivered
                </MenuItem>

                <MenuItem value="Product Not as Described">
                  Product Not as Described
                </MenuItem>

                <MenuItem value="Damaged Product">
                  Damaged Product
                </MenuItem>

                <MenuItem value="Quality Issue">
                  Quality Issue
                </MenuItem>

                <MenuItem value="Other">
                  Other
                </MenuItem>
              </TextField>

              {/* DESCRIPTION */}

              <Typography
                fontWeight={700}
                sx={{ mt: 3, mb: 1 }}
              >
                Description{" "}
                <Box component="span" sx={{ color: "error.main" }}>
                  *
                </Box>
              </Typography>

              <TextField
                fullWidth
                multiline
                minRows={4}
                maxRows={6}
                placeholder="Please explain why you want to return or replace this product..."
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value.slice(0, 500))
                }
                slotProps={{
                  htmlInput: {
                    maxLength: 500,
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    bgcolor: "#fff",
                  },
                }}
              />

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: "block",
                  textAlign: "right",
                  mt: 0.5,
                }}
              >
                {description.length}/500
              </Typography>

              {/* IMAGE UPLOAD */}

              <Typography
                fontWeight={700}
                sx={{ mt: 2, mb: 1 }}
              >
                Upload Images{" "}
                <Typography
                  component="span"
                  color="text.secondary"
                >
                  (Optional)
                </Typography>
              </Typography>

              <Button
                component="label"
                fullWidth
                variant="outlined"
                disabled={images.length >= 5}
                sx={{
                  minHeight: 125,
                  borderRadius: 3,
                  borderStyle: "dashed",
                  borderWidth: 1.5,
                  color: "#5845d6",
                  bgcolor: "#fafaff",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  textTransform: "none",
                  "&:hover": {
                    borderStyle: "dashed",
                    bgcolor: "#f3f1ff",
                  },
                }}
              >
                <CloudUploadOutlinedIcon sx={{ fontSize: 35 }} />

                <Typography fontWeight={700}>
                  Click to upload images
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  PNG, JPG, JPEG (Maximum 5 images, 5MB each)
                </Typography>

                <input
                  hidden
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  multiple
                  onChange={handleImageUpload}
                />
              </Button>

              {/* IMAGE PREVIEWS */}

              {imagePreviews.length > 0 && (
                <Stack
                  direction="row"
                  gap={1.5}
                  sx={{
                    flexWrap: "wrap",
                    mt: 2,
                  }}
                >
                  {imagePreviews.map((item, index) => (
                    <Box
                      key={`${item.file.name}-${index}`}
                      sx={{
                        width: 85,
                        height: 85,
                        position: "relative",
                      }}
                    >
                      <Box
                        component="img"
                        src={item.url}
                        alt="Uploaded product"
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          borderRadius: 2,
                          border: "1px solid #e0e3ed",
                        }}
                      />

                      <Box
                        onClick={() => removeImage(index)}
                        sx={{
                          position: "absolute",
                          top: -7,
                          right: -7,
                          width: 25,
                          height: 25,
                          borderRadius: "50%",
                          bgcolor: "#fff",
                          color: "#dc2626",
                          boxShadow: 2,
                          display: "grid",
                          placeItems: "center",
                          cursor: "pointer",
                        }}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 17 }} />
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}

              <Divider sx={{ my: 3 }} />

              {/* BUTTONS */}

              <Stack
                direction={{
                  xs: "column-reverse",
                  sm: "row",
                }}
                spacing={1.5}
                sx={{
                  justifyContent: "flex-end",
                }}
              >
                <Button
                  variant="outlined"
                  disabled={submitting}
                  onClick={() => navigate("/user/myorder")}
                  sx={{
                    borderRadius: 2.5,
                    px: 4,
                    py: 1.3,
                    color: "#4b5065",
                    borderColor: "#cbd0df",
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={submitting}
                  startIcon={
                    submitting ? (
                      <CircularProgress
                        size={18}
                        color="inherit"
                      />
                    ) : (
                      <SendOutlinedIcon />
                    )
                  }
                  sx={{
                    borderRadius: 2.5,
                    px: 3,
                    py: 1.3,
                    background:
                      "linear-gradient(135deg, #6654e8, #4926c8)",
                    boxShadow:
                      "0 5px 14px rgba(91, 65, 210, 0.25)",
                    textTransform: "none",
                    fontWeight: 700,
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #5845d6, #381ba9)",
                    },
                  }}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Return Request"}
                </Button>
              </Stack>
            </form>
          </Paper>

          {/* RIGHT SIDE */}

          <Stack spacing={3}>
            {/* PRODUCT PREVIEW */}

            <Paper
              elevation={0}
              sx={{
                border: "1px solid #e5e7f2",
                borderRadius: 4,
                overflow: "hidden",
                boxShadow:
                  "0 8px 30px rgba(31, 41, 90, 0.05)",
              }}
            >
              <Box
                sx={{
                  p: 2.5,
                  borderBottom: "1px solid #edf0f6",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2.5,
                      bgcolor: "#eeedff",
                      color: "#5845d6",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <ShoppingBagOutlinedIcon />
                  </Box>

                  <Typography fontWeight={800} fontSize={18}>
                    Product Preview
                  </Typography>
                </Stack>
              </Box>

              <Box sx={{ p: 3 }}>
                {currentProduct ? (
                  <>
                    <Box
                      sx={{
                        height: 210,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        bgcolor: "#fafaff",
                        borderRadius: 3,
                        mb: 2.5,
                        p: 2,
                      }}
                    >
                      {getProductImage(currentProduct) ? (
                        <Box
                          component="img"
                          src={getImageUrl(
                            getProductImage(currentProduct)
                          )}
                          alt={getProductName(currentProduct)}
                          sx={{
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                          }}
                        />
                      ) : (
                        <ShoppingBagOutlinedIcon
                          sx={{
                            fontSize: 65,
                            color: "#c5c2e9",
                          }}
                        />
                      )}
                    </Box>

                    <Typography fontWeight={800} fontSize={18}>
                      {getProductName(currentProduct)}
                    </Typography>

                    <Typography
                      fontWeight={800}
                      fontSize={23}
                      color="#4f46e5"
                      sx={{ mt: 0.5 }}
                    >
                      ₹
                      {getProductPrice(
                        currentProduct
                      ).toLocaleString("en-IN")}
                    </Typography>

                    <Typography
                      color="text.secondary"
                      variant="body2"
                      sx={{ mt: 1 }}
                    >
                      Quantity: {currentProduct.quantity || 1}
                    </Typography>
                  </>
                ) : (
                  <Typography color="text.secondary">
                    Product details are not available.
                  </Typography>
                )}
              </Box>
            </Paper>

            {/* RETURN POLICY */}

            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 4,
                bgcolor: "#f0edff",
                border: "1px solid #e4defe",
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: "center" }}
              >
                <InfoOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography
                  fontWeight={800}
                  color="#3924a8"
                  fontSize={17}
                >
                  Return & Refund Policy
                </Typography>
              </Stack>

              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {[
                  "Return requests are subject to the return window.",
                  "Refunds are processed after approval and verification.",
                  "Product should be returned with its accessories.",
                  "Replacement depends on product availability.",
                ].map((item, index) => (
                  <Stack
                    key={index}
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "flex-start" }}
                  >
                    <CheckCircleIcon
                      sx={{
                        fontSize: 18,
                        color: "#6551d9",
                        mt: 0.3,
                      }}
                    />

                    <Typography
                      variant="body2"
                      color="#34334c"
                    >
                      {item}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Paper>

            {/* HOW IT WORKS */}

            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 4,
                border: "1px solid #e5e7f2",
              }}
            >
              <Typography
                fontWeight={800}
                fontSize={17}
                sx={{ mb: 2 }}
              >
                How It Works?
              </Typography>

              {[
                [
                  "01",
                  "Submit Request",
                  "Fill and submit the return form.",
                ],
                [
                  "02",
                  "Admin Review",
                  "Your request will be reviewed.",
                ],
                [
                  "03",
                  "Product Return",
                  "Follow the return instructions.",
                ],
                [
                  "04",
                  "Refund / Replacement",
                  "Receive your refund or replacement.",
                ],
              ].map(([number, title, subtitle], index) => (
                <Stack
                  key={number}
                  direction="row"
                  spacing={1.5}
                  sx={{
                    mb: index === 3 ? 0 : 2,
                    alignItems: "flex-start",
                  }}
                >
                  <Box
                    sx={{
                      minWidth: 37,
                      height: 37,
                      borderRadius: "50%",
                      bgcolor: "#eeedff",
                      color: "#5845d6",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 800,
                      fontSize: 13,
                    }}
                  >
                    {number}
                  </Box>

                  <Box>
                    <Typography fontWeight={700}>
                      {title}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {subtitle}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Paper>
          </Stack>
        </Box>
      </Box>
    </Drawers1>
  );
}
