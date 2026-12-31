
import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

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

import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const api_url = import.meta.env.VITE_API_URL;

  const [loading, setLoading] = useState(false);

  // Cart products
  const products = Array.isArray(location.state?.products)
    ? location.state.products
    : [];

  // Price Calculation
  const subtotal = useMemo(() => {
    return products.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 1;

      return total + price * quantity;
    }, 0);
  }, [products]);

  const totalItems = useMemo(() => {
    return products.reduce(
      (total, item) => total + (Number(item.quantity) || 1),
      0,
    );
  }, [products]);

  const taxRate = 18;
  const taxAmount = (subtotal * taxRate) / 100;
  const grandTotal = subtotal + taxAmount;

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Product Image
  const getImage = (image) => {
    if (!image) return "";

    const imagePath = String(image);

    return imagePath.startsWith("http")
      ? imagePath
      : `${api_url}/${imagePath.replace(/^\/+/, "")}`;
  };

  // Stock Validation
  const hasStockError = products.some((item) => {
    const quantity = Number(item.quantity) || 1;
    const stock = Number(item.stock);

    return !Number.isFinite(stock) || stock <= 0 || quantity > stock;
  });

  // Place Order
  const HandlePlaceOrder = async () => {
    if (loading) return;

    if (products.length === 0) {
      Swal.fire({
        title: t("emptyCart"),
        text: t("pleaseAddProducts"),
        icon: "warning",
        confirmButtonColor: "#253b80",
      });
      return;
    }

    if (hasStockError) {
      Swal.fire({
        title: t("stockError"),
        text: t("insufficientStock"),
        icon: "warning",
        confirmButtonColor: "#253b80",
      });
      return;
    }

    const confirmation = await Swal.fire({
      title: t("confirmYourOrder"),
      html: `
        <div style="text-align:left">
          <p>${t("totalProducts")}: <b>${products.length}</b></p>
          <p>${t("totalQuantity")}: <b>${totalItems}</b></p>
          <p>${t("subtotal")}: <b>₹${formatPrice(subtotal)}</b></p>
          <p>${t("gst")} (18%): <b>₹${formatPrice(taxAmount)}</b></p>
          <hr/>
          <h3>${t("grandTotal")}: ₹${formatPrice(grandTotal)}</h3>
        </div>
      `,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("placeOrder"),
      cancelButtonText: t("cancel"),
      confirmButtonColor: "#253b80",
      cancelButtonColor: "#94a3b8",
      reverseButtons: true,
    });

    if (!confirmation.isConfirmed) return;

    setLoading(true);

    try {
      const orderData = {
        products: products.map((item) => ({
          id: item._id,
          quantity: Number(item.quantity) || 1,
        })),
        taxAmount: Number(taxAmount),
      };

      const res = await api.post(
        `/cart/user/cartordercreate`,
        orderData,
      );

      const createdOrder = res.data?.data?.order;
      const createdPayment = res.data?.data?.payment;

      if (!createdOrder?._id || !createdPayment) {
        throw new Error(t("orderPaymentDetailsMissing"));
      }

      await Swal.fire({
        title: t("orderCreated"),
        text: t("completePayment"),
        icon: "success",
        confirmButtonText: t("continuePayment"),
        confirmButtonColor: "#253b80",
        allowOutsideClick: false,
      });

      navigate(`/user/payment/${createdOrder._id}`, {
        state: { from: "cart" },
      });

    } catch (error) {
      Swal.fire({
        title: t("orderFailed"),
        text:
          error.response?.data?.message ||
          error.message ||
          t("unableCreateOrder"),
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  };

  // Empty Checkout
  if (products.length === 0) {
    return (
      <Drawers1>
        <Box
          sx={{
            minHeight: "100vh",
            bgcolor: "#f5f7fc",
            pt: { xs: 11, md: 13 },
            px: { xs: 2, sm: 3 },
            pb: 5,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              maxWidth: 650,
              mx: "auto",
              p: { xs: 3, sm: 6 },
              textAlign: "center",
              borderRadius: 4,
              border: "1px solid #e7ebf3",
            }}
          >
            <ShoppingBagOutlinedIcon
              sx={{
                fontSize: 65,
                color: "#536dce",
                mb: 2,
              }}
            />

            <Typography variant="h5" fontWeight={800}>
              {t("noProductsFound")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
              {t("addProductsBeforeCheckout")}
            </Typography>

            <Button
              variant="contained"
              onClick={() => navigate("/cart")}
              sx={{
                bgcolor: "#253b80",
                textTransform: "none",
                fontWeight: 750,
              }}
            >
              {t("goToCart")}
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
        <PageHeader
          backPath="/cart"
          breadcrumbs={[
            { label: t("dashboard"), path: "/home" },
            { label: t("addToCart"), path: "/cart" },
            { label: t("checkout") },
          ]}
        />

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
                sx={{
                  letterSpacing: -1,
                  fontSize: { xs: 27, sm: 32, md: 34 },
                }}
              >
                {t("checkout")}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {t("reviewOrderBeforePayment")}
              </Typography>
            </Box>

            <Chip
              icon={<LockOutlinedIcon />}
              label={t("secureCheckout")}
              sx={{
                bgcolor: "#e8f5e9",
                color: "#15803d",
                fontWeight: 750,
                py: 2.5,
                "& .MuiChip-icon": {
                  color: "#15803d",
                },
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
                  direction={{ xs: "column", sm: "row" }}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1.5}
                  sx={{ mb: 2.5 }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <ShoppingBagOutlinedIcon sx={{ color: "#253b80" }} />

                    <Typography variant="h6" fontWeight={850} color="#172554">
                      {t("orderItems")}
                    </Typography>
                  </Stack>

                  <Chip
                    size="small"
                    label={`${products.length} ${t("products")}`}
                    sx={{
                      bgcolor: "#eef2ff",
                      color: "#253b80",
                      fontWeight: 700,
                    }}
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
                        {/* Product Image */}
                        <Box
                          sx={{
                            width: { xs: "100%", sm: 105 },
                            maxWidth: { xs: 180, sm: 105 },
                            height: 100,
                            bgcolor: "#f7f8fc",
                            borderRadius: 2.5,
                            p: 1,
                            flexShrink: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {item.productImage ? (
                            <CardMedia
                              component="img"
                              image={getImage(item.productImage)}
                              alt={item.productName || "Product"}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                              }}
                            />
                          ) : (
                            <ShoppingBagOutlinedIcon
                              sx={{
                                fontSize: 40,
                                color: "#94a3b8",
                              }}
                            />
                          )}
                        </Box>

                        {/* Product Information */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography
                            fontWeight={800}
                            color="#172554"
                            variant="subtitle1"
                            sx={{ wordBreak: "break-word" }}
                          >
                            {item.productName}
                          </Typography>

                          <Typography variant="caption" color="text.secondary">
                            {t("sku")}: {item.sku || "N/A"}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 1 }}
                          >
                            ₹{formatPrice(item.price)} × {item.quantity || 1}
                          </Typography>
                        </Box>

                        {/* Item Total */}
                        <Box
                          sx={{
                            textAlign: { xs: "left", sm: "right" },
                            minWidth: { sm: 130 },
                          }}
                        >
                          <Typography variant="caption" color="text.secondary">
                            {t("itemTotal")}
                          </Typography>

                          <Typography
                            variant="h6"
                            fontWeight={850}
                            color="#253b80"
                          >
                            ₹
                            {formatPrice(
                              Number(item.price || 0) *
                                (Number(item.quantity) || 1),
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
                  p: { xs: 2.5, sm: 3 },
                  borderRadius: 3.5,
                  border: "1px solid #e7ebf3",
                  position: { lg: "sticky" },
                  top: 100,
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <ReceiptLongOutlinedIcon sx={{ color: "#253b80" }} />

                  <Typography variant="h6" fontWeight={850} color="#172554">
                    {t("priceSummary")}
                  </Typography>
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Stack spacing={2}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      {t("totalProducts")}
                    </Typography>

                    <Typography fontWeight={750}>{products.length}</Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      {t("totalQuantity")}
                    </Typography>

                    <Typography fontWeight={750}>{totalItems}</Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      {t("subtotal")}
                    </Typography>

                    <Typography fontWeight={750}>
                      ₹{formatPrice(subtotal)}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      {t("gst")} ({taxRate}%)
                    </Typography>

                    <Typography fontWeight={750}>
                      ₹{formatPrice(taxAmount)}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      {t("shipping")}
                    </Typography>

                    <Typography color="success.main" fontWeight={750}>
                      {t("free")}
                    </Typography>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 2.5 }} />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                >
                  <Typography fontWeight={850} color="#172554">
                    {t("grandTotal")}
                  </Typography>

                  <Typography variant="h5" fontWeight={900} color="#253b80">
                    ₹{formatPrice(grandTotal)}
                  </Typography>
                </Stack>

                {/* Place Order */}
                <Button
                  fullWidth
                  variant="contained"
                  disabled={loading || hasStockError}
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
                    background: "linear-gradient(135deg,#253b80,#536dce)",
                    "&:hover": {
                      bgcolor: "#192c65",
                      background: "linear-gradient(135deg,#192c65,#4059b4)",
                    },
                  }}
                >
                  {loading ? t("creatingOrder") : t("placeOrder")}
                </Button>

                {hasStockError && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ display: "block", mt: 1 }}
                  >
                    {t("insufficientStock")}
                  </Typography>
                )}

                {/* Back to Cart */}
                <Button
                  fullWidth
                  startIcon={<ArrowBackIcon />}
                  disabled={loading}
                  onClick={() => navigate("/cart")}
                  sx={{
                    mt: 1.5,
                    py: 1.2,
                    textTransform: "none",
                    fontWeight: 750,
                    color: "#253b80",
                  }}
                >
                  {t("backToCart")}
                </Button>

                <Divider sx={{ my: 2.5 }} />

                <Stack direction="row" spacing={1} alignItems="center">
                  <LockOutlinedIcon
                    sx={{ color: "#16a34a", fontSize: 19 }}
                  />

                  <Typography variant="caption" color="text.secondary">
                    {t("paymentSecureMessage")}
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
