import React, { useEffect, useState } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";

import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import LockIcon from "@mui/icons-material/Lock";
import SecurityIcon from "@mui/icons-material/Security";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PaymentsIcon from "@mui/icons-material/Payments";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";

import api from "../axiosInstance";
import Drawers1 from "../Component/Drawers1";
import PageHeader from "../ReuseComponent/PageHeader";

const paymentOptions = [
  {
    value: "UPI",
    label: "UPI Payment",
    description: "Google Pay, PhonePe, Paytm",
    icon: <AccountBalanceWalletIcon />,
  },
  {
    value: "Card",
    label: "Credit / Debit Card",
    description: "Visa, Mastercard, RuPay",
    icon: <CreditCardIcon />,
  },
  {
    value: "Net Banking",
    label: "Net Banking",
    description: "Pay using your bank account",
    icon: <AccountBalanceIcon />,
  },
];

const statusColor = {
  Pending: "warning",
  Paid: "success",
  Failed: "error",
};

export default function Payment() {
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  const api_url = import.meta.env.VITE_API_URL;

  const isFromOrder = location.state?.from === "single view";
  const isFromCart = location.state?.from === "cart";

  // --------------------------------------------------
  // FETCH ORDER AND PAYMENT DETAILS
  // --------------------------------------------------

  const fetchOrderDetails = async (signal) => {
    const response = await api.get(
      `/order/user/single-order/${id.trim()}`,
      signal ? { signal } : {},
    );

    const fetchedOrder = response.data?.deta || null;
    const fetchedPayment = response.data?.payment || null;

    setOrder(fetchedOrder);
    setPayment(fetchedPayment);

    return {
      order: fetchedOrder,
      payment: fetchedPayment,
    };
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchDetails = async () => {
      if (!id || !api_url) {
        setLoading(false);
        setOrder(null);
        setPayment(null);
        return;
      }

      try {
        setLoading(true);

        await fetchOrderDetails(controller.signal);
      } catch (error) {
        if (
          error.code !== "ERR_CANCELED" &&
          !controller.signal.aborted
        ) {
          await Swal.fire({
            icon: "error",
            title: "Unable to Load Order",
            text:
              error.response?.data?.message ||
              "Something went wrong while loading payment details.",
            confirmButtonColor: "#4f46e5",
          });

          navigate("/user/myorders");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      controller.abort();
    };
  }, [id, api_url, navigate]);

  // --------------------------------------------------
  // COMMON HELPERS
  // --------------------------------------------------

  const formatPrice = (amount) => {
    const value = Number(amount) || 0;

    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const payableAmount = Number(order?.grandTotal ?? 0);

  const isFreeOrder =
    Number.isFinite(payableAmount) && payableAmount === 0;

  const isPaid = payment?.Payment_Status === "Paid";
  const isFailed = payment?.Payment_Status === "Failed";

  // --------------------------------------------------
  // OPEN INVOICE
  // --------------------------------------------------

  const openInvoice = async () => {
    try {
      const invoiceRes = await api.get(`/pdf/user/${order._id}`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([invoiceRes.data], {
        type: "application/pdf",
      });

      const pdfUrl = window.URL.createObjectURL(pdfBlob);
      const invoiceWindow = window.open(pdfUrl, "_blank");

      if (!invoiceWindow) {
        window.URL.revokeObjectURL(pdfUrl);

        await Swal.fire({
          icon: "warning",
          title: "Popup Blocked",
          text: "Please allow popups to open your invoice.",
        });
      } else {
        window.setTimeout(() => {
          window.URL.revokeObjectURL(pdfUrl);
        }, 60000);
      }
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiSW52b2ljZSBFcnJvcjoiLCBlcnJvcik=__*/;

      await Swal.fire({
        icon: "error",
        title: "Invoice Error",
        text: "Your order is confirmed, but the invoice could not be opened.",
      });
    }
  };

  // --------------------------------------------------
  // PAYMENT SUCCESS HANDLER
  // ₹0 = DIRECT FREE ORDER CONFIRMATION
  // ₹1+ = CASHFREE PAYMENT
  // --------------------------------------------------

  const handlePaymentSuccess = async () => {
    if (!payment?._id || !order?._id || paymentLoading || isPaid) {
      return;
    }

    const currentAmount = Number(order.grandTotal);

    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      await Swal.fire({
        icon: "error",
        title: "Invalid Amount",
        text: "Order amount is invalid. Please refresh and try again.",
        confirmButtonColor: "#dc2626",
      });

      return;
    }

    const freeOrder = currentAmount === 0;

    const confirmResult = await Swal.fire({
      title: freeOrder ? "Confirm Your Order?" : "Confirm Payment?",
      html: freeOrder
        ? "Your final payable amount is <b>₹0.00</b>.<br/>No online payment is required."
        : `You are about to pay <b>₹${formatPrice(
            currentAmount,
          )}</b> through Cashfree.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: freeOrder
        ? "Confirm Order"
        : "Continue to Payment",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#64748b",
    });

    if (!confirmResult.isConfirmed) return;

    setPaymentLoading(true);

    try {
      let latestPayment = null;

      // ==============================================
      // CASE 1: FINAL AMOUNT IS ₹0
      // CASHFREE WILL NOT BE OPENED
      // ==============================================

      if (freeOrder) {
        const freeResponse = await api.post(
          `/payment/user/confirm-free-payment/${payment._id}`,
          {},
        );

        if (!freeResponse.data?.success) {
          throw new Error(
            freeResponse.data?.message ||
              "Free order confirmation failed.",
          );
        }

        // Always verify the final status from backend.
        const statusResponse = await api.get(
          `/order/user/single-order/${id.trim()}`,
        );

        latestPayment = statusResponse.data?.payment || null;

        const latestOrder = statusResponse.data?.deta || null;

        if (latestOrder) {
          setOrder(latestOrder);
        }

        if (latestPayment) {
          setPayment(latestPayment);
        }

        if (latestPayment?.Payment_Status !== "Paid") {
          throw new Error(
            "Backend has not confirmed this free order. Please try again or check My Orders.",
          );
        }
      }

      // ==============================================
      // CASE 2: FINAL AMOUNT IS GREATER THAN ₹0
      // EXISTING CASHFREE FLOW
      // ==============================================

      else {
        // Existing Cashfree order creation API.
        const createOrderResponse = await api.post(
          `/payment/user/create-cashfree-order/${payment._id}`,
          {},
        );

        const paymentSessionId =
          createOrderResponse.data?.data?.payment_session_id;

        if (!paymentSessionId) {
          throw new Error(
            "Cashfree payment session ID not received.",
          );
        }

        // Cashfree is loaded only when amount is greater than zero.
        const cashfree = await load({
          mode: "sandbox",
        });

        const checkoutResult = await cashfree.checkout({
          paymentSessionId,
          redirectTarget: "_modal",
        });

        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIkNhc2hmcmVlIENoZWNrb3V0IFJlc3VsdDoiLCBjaGVja291dFJlc3VsdCk=__*/;

        if (checkoutResult?.redirect) {
          await Swal.fire({
            icon: "info",
            title: "Continue Payment",
            text:
              "Cashfree is redirecting you to its secure payment page.",
            confirmButtonColor: "#4f46e5",
          });

          return;
        }

        // Verify payment status from backend.
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const statusResponse = await api.get(
            `/order/user/single-order/${id.trim()}`,
          );

          latestPayment = statusResponse.data?.payment || null;

          if (
            latestPayment?.Payment_Status === "Paid" ||
            latestPayment?.Payment_Status === "Failed"
          ) {
            break;
          }

          await new Promise((resolve) =>
            window.setTimeout(resolve, 1500),
          );
        }

        if (latestPayment) {
          setPayment(latestPayment);
        }
      }

      // ==============================================
      // COMMON SUCCESS HANDLING
      // ==============================================

      if (latestPayment?.Payment_Status === "Paid") {
        const successResult = await Swal.fire({
          icon: "success",
          title: freeOrder
            ? "Order Confirmed!"
            : "Payment Successful!",
          text: freeOrder
            ? "Your free order has been confirmed successfully."
            : "Your payment has been verified successfully.",
          confirmButtonText: "Continue",
          confirmButtonColor: "#16a34a",
        });

        if (successResult.isConfirmed) {
          await openInvoice();
        }

        navigate("/home");
      } else if (latestPayment?.Payment_Status === "Failed") {
        await Swal.fire({
          icon: "error",
          title: "Payment Failed",
          text:
            latestPayment.Failure_Reason ||
            "Payment could not be completed. You can retry.",
          confirmButtonColor: "#dc2626",
        });
      } else {
        await Swal.fire({
          icon: "info",
          title: "Payment Processing",
          text:
            "Final payment status is not available yet. Please check My Orders again.",
          confirmButtonColor: "#4f46e5",
        });
      }
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiUGF5bWVudCBFcnJvcjoiLCBlcnJvcik=__*/;

      await Swal.fire({
        icon: "error",
        title: "Unable to Complete Payment",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to complete payment. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  // --------------------------------------------------
  // APPLY COUPON
  // --------------------------------------------------

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      return Swal.fire({
        icon: "warning",
        title: "Enter Coupon Code",
        text: "Please enter a coupon code.",
      });
    }

    if (isPaid) return;

    setCouponLoading(true);

    try {
      const response = await api.post("/coupan/apply", {
        coupancode: couponCode.trim().toUpperCase(),
        orderid: order._id,
      });

      const result = response.data?.data;

      if (!response.data?.success || !result?.success) {
        throw new Error(
          response.data?.message ||
            "Coupon could not be applied.",
        );
      }

      setOrder((prev) => ({
        ...prev,
        originalGrandTotal: result.originalAmount,
        discountAmount: result.discountAmount,
        couponCode: result.couponCode,
        grandTotal: result.finalAmount,
      }));

      setCouponCode("");

      await Swal.fire({
        icon: "success",
        title: "Coupon Applied!",
        html: `
          <p>Coupon: <b>${result.couponCode}</b></p>
          <p>You saved <b>₹${formatPrice(
            result.discountAmount,
          )}</b></p>
          <p>Final Amount: <b>₹${formatPrice(
            result.finalAmount,
          )}</b></p>
        `,
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Coupon Not Applied",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to apply coupon.",
      });
    } finally {
      setCouponLoading(false);
    }
  };

  // --------------------------------------------------
  // REMOVE COUPON
  // --------------------------------------------------

  const handleRemoveCoupon = async () => {
    if (isPaid || !order?.couponCode) return;

    const confirmResult = await Swal.fire({
      title: "Remove Coupon?",
      text: "Are you sure you want to remove this coupon?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Remove",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!confirmResult.isConfirmed) return;

    setCouponLoading(true);

    try {
      const response = await api.delete(
        `/coupan/remove/${order._id}`,
      );

      const result = response.data?.data;

      if (!response.data?.success || !result?.success) {
        throw new Error(
          response.data?.message ||
            "Coupon could not be removed.",
        );
      }

      setOrder((prev) => ({
        ...prev,
        grandTotal: result.finalAmount,
        originalGrandTotal: null,
        discountAmount: 0,
        couponCode: null,
      }));

      await Swal.fire({
        icon: "success",
        title: "Coupon Removed",
        text: "Original order amount has been restored.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiUkVNT1ZFIENPVVBPTiBFUlJPUjoiLCBlcnJvcik=__*/;

      await Swal.fire({
        icon: "error",
        title: "Unable to Remove Coupon",
        text:
          error.response?.data?.message ||
          error.message ||
          "Something went wrong.",
      });
    } finally {
      setCouponLoading(false);
    }
  };

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (loading) {
    return (
      <Drawers1>
        <Box
          sx={{
            minHeight: "80vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <CircularProgress />

          <Typography sx={{ color: "text.secondary" }}>
            Loading payment details...
          </Typography>
        </Box>
      </Drawers1>
    );
  }

  // --------------------------------------------------
  // NOT FOUND SCREEN
  // --------------------------------------------------

  if (!order || !payment) {
    return (
      <Drawers1>
        <Box
          sx={{
            p: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="h6">
            Payment details not found
          </Typography>

          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={() => navigate("/user/myorder")}
          >
            Back to My Orders
          </Button>
        </Box>
      </Drawers1>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fb",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <PageHeader
          backPath={
            isFromOrder
              ? "/home"
              : isFromCart
                ? "/cart"
                : "/user/myorder"
          }
          breadcrumbs={
            isFromOrder
              ? [
                  { label: "Dashboard", path: "/home" },
                  { label: "Payment Gateway" },
                ]
              : isFromCart
                ? [
                    { label: "Dashboard", path: "/home" },
                    { label: "Add to Cart", path: "/cart" },
                    { label: "Checkout" },
                    { label: "Payment Gateway" },
                  ]
                : [
                    { label: "Dashboard", path: "/home" },
                    { label: "My Orders", path: "/user/myorder" },
                    { label: "Payment Gateway" },
                  ]
          }
        />

        {/* HEADER */}

        <Box sx={{ mb: 4 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1.5}
            sx={{
              alignItems: {
                xs: "flex-start",
                sm: "center",
              },
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                bgcolor: "#eef2ff",
                color: "#4f46e5",
                borderRadius: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <PaymentsIcon fontSize="large" />
            </Box>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172554"
                sx={{ fontSize: { xs: 25, md: 32 } }}
              >
                Secure Checkout
              </Typography>

              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: 14,
                }}
              >
                {isFreeOrder
                  ? "Confirm your order without making an online payment."
                  : "Complete your payment to process your order."}
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{
              mt: 2,
              alignItems: "center",
            }}
          >
            <LockIcon
              sx={{
                fontSize: 16,
                color: "#16a34a",
              }}
            />

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {isFreeOrder
                ? "No payment gateway required for this order."
                : "Secure Cashfree Payment Gateway"}
            </Typography>
          </Stack>
        </Box>

        <Grid container spacing={3}>
          {/* LEFT PAYMENT SECTION */}

          <Grid size={{ xs: 12, md: 7 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e5e7eb",
                bgcolor: "#fff",
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  mb: 1,
                }}
              >
                <ShoppingBagOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography variant="h6" fontWeight={800}>
                  {isFreeOrder ? "Order Confirmation" : "Payment Method"}
                </Typography>
              </Stack>

              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: 14,
                  mb: 3,
                }}
              >
                {isFreeOrder
                  ? "Your coupon covers the complete order amount. You can confirm your order directly."
                  : "Choose a preferred option. You can select the final payment method in Cashfree checkout."}
              </Typography>

              <Alert
                severity={
                  isPaid
                    ? "success"
                    : isFailed
                      ? "error"
                      : isFreeOrder
                        ? "success"
                        : "warning"
                }
                sx={{
                  mb: 3,
                  borderRadius: 2,
                }}
              >
                Payment Status: {payment.Payment_Status}
              </Alert>

              {/* SHOW PAYMENT OPTIONS ONLY FOR AMOUNT > 0 */}

              {!isFreeOrder && (
                <>
                  <RadioGroup
                    value={paymentMethod}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  >
                    <Stack spacing={2}>
                      {paymentOptions.map((option) => {
                        const selected =
                          paymentMethod === option.value;

                        return (
                          <Paper
                            key={option.value}
                            variant="outlined"
                            sx={{
                              borderRadius: 2.5,
                              border: selected
                                ? "1.5px solid #4f46e5"
                                : "1px solid #e5e7eb",
                              bgcolor: selected ? "#f5f7ff" : "#fff",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                borderColor: "#818cf8",
                              },
                            }}
                          >
                            <FormControlLabel
                              value={option.value}
                              disabled={isPaid || paymentLoading}
                              control={
                                <Radio
                                  sx={{
                                    color: "#94a3b8",
                                    "&.Mui-checked": {
                                      color: "#4f46e5",
                                    },
                                  }}
                                />
                              }
                              sx={{
                                m: 0,
                                p: 2,
                                width: "100%",
                                alignItems: "center",
                              }}
                              label={
                                <Stack
                                  direction="row"
                                  spacing={2}
                                  sx={{
                                    alignItems: "center",
                                  }}
                                >
                                  <Box
                                    sx={{
                                      width: 46,
                                      height: 46,
                                      borderRadius: 2,
                                      bgcolor: "#eef2ff",
                                      color: "#4f46e5",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      flexShrink: 0,
                                    }}
                                  >
                                    {option.icon}
                                  </Box>

                                  <Box>
                                    <Typography
                                      fontWeight={700}
                                      color="#1e293b"
                                    >
                                      {option.label}
                                    </Typography>

                                    <Typography
                                      variant="caption"
                                      sx={{
                                        color: "text.secondary",
                                      }}
                                    >
                                      {option.description}
                                    </Typography>
                                  </Box>
                                </Stack>
                              }
                            />
                          </Paper>
                        );
                      })}
                    </Stack>
                  </RadioGroup>

                  <Divider sx={{ my: 3 }} />

                  <Typography fontWeight={800} sx={{ mb: 2 }}>
                    Preferred Payment Option
                  </Typography>

                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: "#f8fafc",
                      borderRadius: 2.5,
                      border: "1px solid #e5e7eb",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1}
                      sx={{
                        justifyContent: "space-between",
                        alignItems: {
                          xs: "flex-start",
                          sm: "center",
                        },
                      }}
                    >
                      <Box>
                        <Typography fontWeight={700}>
                          {paymentMethod}
                        </Typography>

                        <Typography
                          variant="caption"
                          sx={{ color: "text.secondary" }}
                        >
                          Payment will be completed securely through Cashfree.
                        </Typography>
                      </Box>

                      <Chip
                        label="Selected"
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    </Stack>
                  </Box>
                </>
              )}

              {/* FREE ORDER INFORMATION */}

              {isFreeOrder && (
                <Alert
                  severity="success"
                  icon={<CheckCircleOutlineIcon />}
                  sx={{
                    borderRadius: 2.5,
                    py: 2,
                  }}
                >
                  <Typography fontWeight={800}>
                    No Payment Required
                  </Typography>

                  <Typography variant="body2">
                    Your final payable amount is ₹0.00. Click Confirm Order
                    to complete your order directly.
                  </Typography>
                </Alert>
              )}

              {/* PAYMENT BUTTON */}

              {isPaid ? (
                <Alert severity="success" sx={{ mt: 3 }}>
                  Your order is already confirmed successfully.
                </Alert>
              ) : (
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handlePaymentSuccess}
                  disabled={paymentLoading}
                  endIcon={
                    paymentLoading ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <ArrowForwardIcon />
                    )
                  }
                  sx={{
                    mt: 3,
                    py: 1.7,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 800,
                    fontSize: 15,
                    bgcolor: "#4f46e5",
                    boxShadow: "0 5px 14px rgba(79,70,229,0.2)",
                    "&:hover": {
                      bgcolor: "#4338ca",
                    },
                  }}
                >
                  {paymentLoading
                    ? "Processing..."
                    : isFreeOrder
                      ? "Confirm Order ₹0.00"
                      : isFailed
                        ? `Retry Payment ₹${formatPrice(
                            order.grandTotal,
                          )}`
                        : `Pay Now ₹${formatPrice(order.grandTotal)}`}
                </Button>
              )}

              <Stack
                direction="row"
                spacing={1}
                sx={{
                  mt: 3,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SecurityIcon
                  sx={{
                    color: "#16a34a",
                    fontSize: 18,
                  }}
                />

                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    textAlign: "center",
                  }}
                >
                  {isFreeOrder
                    ? "No payment will be charged for this order."
                    : "You will be redirected to Cashfree's secure checkout to complete payment."}
                </Typography>
              </Stack>
            </Paper>
          </Grid>

          {/* RIGHT ORDER SUMMARY */}

          <Grid size={{ xs: 12, md: 5 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                borderRadius: 3,
                border: "1px solid #e5e7eb",
                bgcolor: "#fff",
                position: { md: "sticky" },
                top: 20,
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <ReceiptLongOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography variant="h6" fontWeight={800}>
                  Order Summary
                </Typography>
              </Stack>

              {/* ORDER NUMBER AND STATUS */}

              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  bgcolor: "#f8fafc",
                  border: "1px solid #e5e7eb",
                  mb: 3,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    fontWeight: 700,
                  }}
                >
                  ORDER NUMBER
                </Typography>

                <Typography
                  fontWeight={800}
                  color="#1e293b"
                  sx={{
                    wordBreak: "break-word",
                    mt: 0.5,
                  }}
                >
                  {order.orderNumber || "N/A"}
                </Typography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  sx={{
                    mt: 2,
                    justifyContent: "space-between",
                    alignItems: {
                      xs: "flex-start",
                      sm: "center",
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary" }}
                  >
                    Payment Status
                  </Typography>

                  <Chip
                    label={payment.Payment_Status || "Pending"}
                    size="small"
                    color={
                      statusColor[payment.Payment_Status] || "default"
                    }
                    icon={
                      payment.Payment_Status === "Paid" ? (
                        <CheckCircleOutlineIcon />
                      ) : undefined
                    }
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
              </Box>

              {/* ORDER PRODUCTS */}

              <Typography fontWeight={700} sx={{ mb: 2 }}>
                Order Details
              </Typography>

              {Array.isArray(order.products) &&
                order.products.map((item, index) => (
                  <Stack
                    key={item.productId || item._id || index}
                    direction="row"
                    spacing={2}
                    sx={{
                      mb: 2,
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={700} fontSize={14}>
                        {item.name || "Product"}
                      </Typography>

                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        Quantity: {item.quantity}
                      </Typography>
                    </Box>

                    <Typography
                      fontWeight={700}
                      fontSize={14}
                      sx={{ flexShrink: 0 }}
                    >
                      ₹{formatPrice(item.total)}
                    </Typography>
                  </Stack>
                ))}

              <Divider sx={{ my: 2.5 }} />

              {/* APPLY COUPON */}

              <Box
                sx={{
                  p: 2,
                  mb: 3,
                  border: "1px solid #e5e7eb",
                  borderRadius: 2.5,
                  bgcolor: "#fff",
                }}
              >
                <Typography fontWeight={800} sx={{ mb: 1.5 }}>
                  Apply Coupon
                </Typography>

                {order.couponCode ? (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: "#ecfdf5",
                      border: "1px solid #bbf7d0",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <Box>
                        <Typography
                          fontWeight={800}
                          color="#047857"
                        >
                          {order.couponCode}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="#047857"
                        >
                          Coupon applied successfully
                        </Typography>
                      </Box>

                      <Button
                        size="small"
                        color="error"
                        onClick={handleRemoveCoupon}
                        disabled={couponLoading || isPaid}
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                        }}
                      >
                        Remove
                      </Button>
                    </Box>

                    <Typography
                      fontWeight={800}
                      color="#059669"
                      sx={{ mt: 1 }}
                    >
                      You saved ₹{formatPrice(order.discountAmount)}
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1,
                        alignItems: "stretch",
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(event) =>
                            setCouponCode(
                              event.target.value.toUpperCase(),
                            )
                          }
                          placeholder="Enter coupon code"
                          disabled={couponLoading || isPaid}
                          style={{
                            width: "100%",
                            height: "44px",
                            padding: "0 12px",
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            outline: "none",
                            fontSize: "14px",
                            boxSizing: "border-box",
                          }}
                        />
                      </Box>

                      <Button
                        variant="contained"
                        onClick={handleApplyCoupon}
                        disabled={
                          couponLoading ||
                          isPaid ||
                          !couponCode.trim()
                        }
                        sx={{
                          px: 2.5,
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 800,
                          bgcolor: "#4f46e5",
                          "&:hover": {
                            bgcolor: "#4338ca",
                          },
                        }}
                      >
                        {couponLoading ? (
                          <CircularProgress
                            size={20}
                            color="inherit"
                          />
                        ) : (
                          "Apply"
                        )}
                      </Button>
                    </Box>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mt: 1,
                      }}
                    >
                      Enter a valid coupon code to get a discount.
                    </Typography>
                  </Box>
                )}
              </Box>

              {/* PRICE SUMMARY */}

              <Stack spacing={2}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: 14,
                    }}
                  >
                    Subtotal
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.subtotal)}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: 14,
                    }}
                  >
                    Tax
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.taxAmount)}
                  </Typography>
                </Stack>
              </Stack>

              {order.couponCode && (
                <>
                  <Divider sx={{ my: 2 }} />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                  >
                    <Typography
                      color="text.secondary"
                      fontSize={14}
                    >
                      Original Total
                    </Typography>

                    <Typography fontWeight={600}>
                      ₹{formatPrice(order.originalGrandTotal)}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    sx={{ mt: 2 }}
                  >
                    <Typography
                      color="success.main"
                      fontSize={14}
                    >
                      Coupon Discount ({order.couponCode})
                    </Typography>

                    <Typography
                      fontWeight={700}
                      color="success.main"
                    >
                      - ₹{formatPrice(order.discountAmount)}
                    </Typography>
                  </Stack>
                </>
              )}

              <Divider sx={{ my: 2.5 }} />

              {/* FINAL PAYABLE AMOUNT */}

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1}
                sx={{
                  justifyContent: "space-between",
                  alignItems: {
                    xs: "flex-start",
                    sm: "center",
                  },
                }}
              >
                <Typography fontWeight={800} fontSize={16}>
                  Total Amount
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={900}
                  color="#4f46e5"
                >
                  ₹{formatPrice(order.grandTotal)}
                </Typography>
              </Stack>

              {/* CHECKOUT INFORMATION */}

              <Box
                sx={{
                  mt: 3,
                  p: 2.5,
                  bgcolor: "#f0fdf4",
                  border: "1px solid #dcfce7",
                  borderRadius: 2.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  sx={{ alignItems: "center" }}
                >
                  <SecurityIcon
                    sx={{
                      color: "#16a34a",
                      fontSize: 25,
                      flexShrink: 0,
                    }}
                  />

                  <Box>
                    <Typography
                      fontWeight={800}
                      fontSize={14}
                      color="#166534"
                    >
                      {isFreeOrder
                        ? "No Payment Required"
                        : "Safe & Secure Checkout"}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{ color: "#166534" }}
                    >
                      {isFreeOrder
                        ? "Your payable amount is zero. No money will be charged."
                        : "Your payment is securely handled by Cashfree."}
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Button
                fullWidth
                variant="text"
                onClick={() => navigate("/user/myorder")}
                sx={{
                  mt: 2,
                  textTransform: "none",
                  color: "#64748b",
                  fontWeight: 700,
                }}
              >
                Back to My Orders
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Drawers1>
  );
}
