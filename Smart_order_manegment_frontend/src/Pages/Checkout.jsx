
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";

import Drawers1 from "../Component/Drawers1";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import CardMedia from "@mui/material/CardMedia";
import CircularProgress from "@mui/material/CircularProgress";

import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  // Cart se received products
  const products = location.state?.products || [];

  const token = localStorage.getItem("token");

  // Price calculation
  const subtotal = useMemo(() => {
    return products.reduce(
      (total, item) =>
        total + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );
  }, [products]);

  const taxRate = 18;
  const taxAmount = (subtotal * taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const getImage = (image) => {
    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `http://localhost:5600/${image.replace(/^\/+/, "")}`;
  };

// Place Order
const HandlePlaceOrder = async () => {
  if (products.length === 0) {
    Swal.fire(
      "Empty Cart",
      "Please add products first.",
      "warning"
    );
    return;
  }

  if (
    products.some(
      (item) =>
        Number(item.quantity || 1) > Number(item.stock)
    )
  ) {
    Swal.fire(
      "Stock Error",
      "One or more products have insufficient stock.",
      "warning"
    );
    return;
  }

  const confirm = await Swal.fire({
    title: "Confirm Your Order?",
    html: `
      <div style="text-align:left">
        <p>Total Products: <b>${products.length}</b></p>
        <p>Subtotal: <b>₹${formatPrice(subtotal)}</b></p>
        <p>GST (18%): <b>₹${formatPrice(taxAmount)}</b></p>
        <hr/>
        <h3>Grand Total: ₹${formatPrice(grandTotal)}</h3>
      </div>
    `,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Place Order",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#253b80",
  });

  if (!confirm.isConfirmed) return;

  setLoading(true);

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      Swal.fire(
        "Login Required",
        "Please login first.",
        "warning"
      );
      return;
    }

    // Cart products data
    const orderData = {
      products: products.map((item) => ({
        id: item._id,
        quantity: Number(item.quantity || 1),
      })),
      taxAmount: Number(taxAmount),
    };

    // Separate Cart Order API
    const res = await axios.post(
      "http://localhost:5600/cart/user/cartordercreate",
      orderData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const createdOrder = res.data.data.order;
    const createdPayment = res.data.data.payment;

    if (!createdOrder || !createdPayment) {
      throw new Error("Order or payment details not received.");
    }

    await Swal.fire({
      title: "Order Created!",
      text: "Please complete your payment to confirm your order.",
      icon: "success",
      confirmButtonText: "Continue to Payment",
      confirmButtonColor: "#253b80",
    });

    // Navigate to Payment Page
    navigate(`/user/payment/${createdOrder._id}`);

  } catch (error) {
    console.log("Checkout Error:", error);

    Swal.fire({
      title: "Order Failed!",
      text:
        error.response?.data?.message ||
        error.message ||
        "Unable to create your order.",
      icon: "error",
      confirmButtonColor: "#dc2626",
    });

  } finally {
    setLoading(false);
  }
};

  // Empty checkout
  if (products.length === 0) {
    return (
      <Drawers1>
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f7fc", pt: 13, px: 3 }}>
          <Paper
            elevation={0}
            sx={{
              maxWidth: 650,
              mx: "auto",
              p: 6,
              textAlign: "center",
              borderRadius: 4,
            }}
          >
            <ShoppingBagOutlinedIcon
              sx={{ fontSize: 65, color: "#536dce", mb: 2 }}
            />

            <Typography variant="h5" fontWeight={800}>
              No Products Found
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              Please add products to your cart before checkout.
            </Typography>

            <Button
              variant="contained"
              onClick={() => navigate("/cart")}
              sx={{ bgcolor: "#253b80" }}
            >
              Go to Cart
            </Button>
          </Paper>
        </Box>
      </Drawers1>
    );
  }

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
        <Box sx={{ maxWidth: 1400, mx: "auto" }}>
          {/* Header */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 4 }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={850}
                color="#172554"
                sx={{ letterSpacing: -1 }}
              >
                Checkout
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Review your order before proceeding to payment
              </Typography>
            </Box>

            <Chip
              icon={<LockOutlinedIcon />}
              label="Secure Checkout"
              sx={{
                bgcolor: "#e8f5e9",
                color: "#15803d",
                fontWeight: 750,
                py: 2.5,
                "& .MuiChip-icon": { color: "#15803d" },
              }}
            />
          </Stack>

          <Grid container spacing={3} alignItems="flex-start">
            {/* Product Details */}
            <Grid size={{ xs: 12, lg: 8 }}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderRadius: 3.5,
                  border: "1px solid #e7ebf3",
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ mb: 2.5 }}
                >
                  <ShoppingBagOutlinedIcon sx={{ color: "#253b80" }} />

                  <Typography variant="h6" fontWeight={850} color="#172554">
                    Order Items
                  </Typography>

                  <Chip
                    size="small"
                    label={`${products.length} Products`}
                    sx={{ bgcolor: "#eef2ff", color: "#253b80" }}
                  />
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Stack spacing={2.5}>
                  {products.map((item) => (
                    <Box key={item._id}>
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                        alignItems={{ xs: "flex-start", sm: "center" }}
                      >
                        <Box
                          sx={{
                            width: 105,
                            height: 100,
                            bgcolor: "#f7f8fc",
                            borderRadius: 2.5,
                            p: 1,
                            flexShrink: 0,
                          }}
                        >
                          <CardMedia
                            component="img"
                            image={getImage(item.productImage)}
                            alt={item.productName}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                            }}
                          />
                        </Box>

                        <Box sx={{ flex: 1 }}>
                          <Typography
                            fontWeight={800}
                            color="#172554"
                            variant="subtitle1"
                          >
                            {item.productName}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            SKU: {item.sku || "N/A"}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 1 }}
                          >
                            ₹{formatPrice(item.price)} ×{" "}
                            {item.quantity || 1}
                          </Typography>
                        </Box>

                        <Box sx={{ textAlign: { sm: "right" } }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            ITEM TOTAL
                          </Typography>

                          <Typography
                            variant="h6"
                            fontWeight={850}
                            color="#253b80"
                          >
                            ₹
                            {formatPrice(
                              Number(item.price || 0) *
                                Number(item.quantity || 1)
                            )}
                          </Typography>
                        </Box>
                      </Stack>

                      <Divider sx={{ mt: 2.5 }} />
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>

            {/* Price Summary */}
            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3.5,
                  border: "1px solid #e7ebf3",
                  position: { lg: "sticky" },
                  top: 100,
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <ReceiptLongOutlinedIcon sx={{ color: "#253b80" }} />

                  <Typography variant="h6" fontWeight={850} color="#172554">
                    Price Summary
                  </Typography>
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      Total Products
                    </Typography>
                    <Typography fontWeight={750}>
                      {products.length}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      Total Quantity
                    </Typography>
                    <Typography fontWeight={750}>
                      {products.reduce(
                        (total, item) =>
                          total + Number(item.quantity || 1),
                        0
                      )}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      Subtotal
                    </Typography>
                    <Typography fontWeight={750}>
                      ₹{formatPrice(subtotal)}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      GST ({taxRate}%)
                    </Typography>
                    <Typography fontWeight={750}>
                      ₹{formatPrice(taxAmount)}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      Shipping
                    </Typography>
                    <Typography color="success.main" fontWeight={750}>
                      Free
                    </Typography>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={850} color="#172554">
                    Grand Total
                  </Typography>

                  <Typography variant="h5" fontWeight={900} color="#253b80">
                    ₹{formatPrice(grandTotal)}
                  </Typography>
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  disabled={loading}
                  onClick={HandlePlaceOrder}
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <PaymentOutlinedIcon />
                    )
                  }
                  sx={{
                    mt: 3,
                    py: 1.6,
                    borderRadius: 2.5,
                    textTransform: "none",
                    fontSize: 15,
                    fontWeight: 800,
                    bgcolor: "#253b80",
                    background:
                      "linear-gradient(135deg,#253b80,#536dce)",
                    "&:hover": {
                      bgcolor: "#192c65",
                      background:
                        "linear-gradient(135deg,#192c65,#4059b4)",
                    },
                  }}
                >
                  {loading ? "Creating Order..." : "Place Order"}
                </Button>

                <Button
                  fullWidth
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate("/cart")}
                  sx={{
                    mt: 1.5,
                    py: 1.2,
                    textTransform: "none",
                    fontWeight: 750,
                    color: "#253b80",
                  }}
                >
                  Back to Cart
                </Button>

                <Divider sx={{ my: 2.5 }} />

                <Stack direction="row" spacing={1} alignItems="center">
                  <LockOutlinedIcon
                    sx={{ color: "#16a34a", fontSize: 19 }}
                  />

                  <Typography variant="caption" color="text.secondary">
                    Your payment details are handled securely.
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Drawers1>
  );
}
