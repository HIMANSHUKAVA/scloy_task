import React, { useEffect, useState } from "react";
import { load } from "@cashfreepayments/cashfree-js";
import axios from "axios";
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

  const location = useLocation();

  const isFromOrder = location.state?.from === "single view";
  const isFromMyOrder = location.state?.from === "myorder";
  const isFromCart = location.state?.from === "cart";

  const { id } = useParams();
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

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

        const res = await axios.get(
          `${api_url}/order/user/single-order/${id.trim()}`,
          {
            withCredentials: true,
            signal: controller.signal,
          },
        );

        if (!controller.signal.aborted) {
          setOrder(res.data?.deta || null);
          setPayment(res.data?.payment || null);
        }
      } catch (error) {
        if (error.code !== "ERR_CANCELED" && !controller.signal.aborted) {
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

  const formatPrice = (amount) => {
    const value = Number(amount) || 0;

    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const isPaid = payment?.Payment_Status === "Paid";
  const isFailed = payment?.Payment_Status === "Failed";

  const handlePaymentSuccess = async () => {
    if (!payment?._id || !order?._id || paymentLoading) return;

    const confirmResult = await Swal.fire({
      title: "Confirm Payment?",
      html: `You are about to pay <b>₹${formatPrice(
        order.grandTotal,
      )}</b> through Cashfree.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Continue to Payment",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#64748b",
    });

    if (!confirmResult.isConfirmed) return;

    const phoneResult = await Swal.fire({
      title: "Mobile Number",
      text: "Enter your 10-digit mobile number for Cashfree checkout.",
      input: "tel",
      inputPlaceholder: "9876543210",
      inputAttributes: {
        maxlength: "10",
        inputmode: "numeric",
        autocomplete: "tel",
      },
      showCancelButton: true,
      confirmButtonText: "Proceed",
      confirmButtonColor: "#4f46e5",
      inputValidator: (value) => {
        if (!/^[6-9]\d{9}$/.test(String(value || "").trim())) {
          return "Please enter a valid 10-digit Indian mobile number.";
        }
      },
    });

    if (!phoneResult.isConfirmed) return;

    setPaymentLoading(true);

    try {
      // 1. Create Cashfree order from your backend.
      const createOrderResponse = await axios.post(
        `${api_url}/payment/user/create-cashfree-order/${payment._id}`,
        {
          customer_phone: phoneResult.value.trim(),
        },
        {
          withCredentials: true,
        },
      );

      const paymentSessionId =
        createOrderResponse.data?.data?.payment_session_id;

      if (!paymentSessionId) {
        throw new Error("Cashfree payment session ID not received.");
      }

      // 2. Open Cashfree hosted checkout.
      const cashfree = await load({ mode: "sandbox" });

      const checkoutResult = await cashfree.checkout({
        paymentSessionId,
        redirectTarget: "_modal",
      });

      if (checkoutResult?.redirect) {
        await Swal.fire({
          icon: "info",
          title: "Continue Payment",
          text: "Cashfree is redirecting you to its secure payment page.",
          confirmButtonColor: "#4f46e5",
        });
        return;
      }

      // 3. Checkout callback is not final proof of payment.
      // Wait for the backend webhook to update the payment record.
      let latestPayment = null;

      for (let attempt = 0; attempt < 8; attempt += 1) {
        const statusResponse = await axios.get(
          `${api_url}/order/user/single-order/${id.trim()}`,
          { withCredentials: true },
        );

        latestPayment = statusResponse.data?.payment || null;

        if (
          latestPayment?.Payment_Status === "Paid" ||
          latestPayment?.Payment_Status === "Failed"
        ) {
          break;
        }

        await new Promise((resolve) => window.setTimeout(resolve, 1500));
      }

      if (latestPayment) {
        setPayment(latestPayment);
      }

      if (latestPayment?.Payment_Status === "Paid") {
        const successResult = await Swal.fire({
          icon: "success",
          title: "Payment Successful!",
          text: "Your payment has been verified successfully.",
          confirmButtonText: "Continue",
          confirmButtonColor: "#16a34a",
        });

        if (successResult.isConfirmed) {
          try {
            const invoiceRes = await axios.get(
              `${api_url}/pdf/user/${order._id}`,
              {
                withCredentials: true,
                responseType: "blob",
              },
            );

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
          } catch (invoiceError) {
            console.error("Invoice Error:", invoiceError);
            await Swal.fire({
              icon: "error",
              title: "Invoice Error",
              text: "Payment is successful, but the invoice could not be opened.",
            });
          }
        }

        navigate("/home");
      } else if (latestPayment?.Payment_Status === "Failed") {
        await Swal.fire({
          icon: "error",
          title: "Payment Failed",
          text:
            latestPayment.Failure_Reason ||
            "Cashfree could not complete this payment. You can retry.",
          confirmButtonColor: "#dc2626",
        });
      } else {
        await Swal.fire({
          icon: "info",
          title: "Payment Processing",
          text: "Cashfree has not confirmed the final status yet. Please check My Orders again in a few moments. Do not pay again until the status is updated.",
          confirmButtonColor: "#4f46e5",
        });
      }
    } catch (error) {
      console.error("Cashfree Payment Error:", error);

      await Swal.fire({
        icon: "error",
        title: "Unable to Start Payment",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to start Cashfree checkout. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setPaymentLoading(false);
    }
  };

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

  if (!order || !payment) {
    return (
      <Drawers1>
        <Box
          sx={{
            p: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="h6">Payment details not found</Typography>

          <Button
            variant="contained"
            sx={{ mt: 2 }}
            onClick={() => navigate("/user/myorders")}
          >
            Back to My Orders
          </Button>
        </Box>
      </Drawers1>
    );
  }

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fb",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* <PageHeader
          backPath={isFromOrder ? "/home" : "/user/myorder"}
          breadcrumbs={
            isFromOrder
              ? [
                  { label: "Dashboard", path: "/home" },
                  { label: "Payment Gateway" },
                ]
              : [
                  { label: "Dashboard", path: "/home" },
                  { label: "My Orders", path: "/user/myorder" },
                  { label: "Payment Gateway" },
                ]
          }
        /> */}

        <PageHeader
          backPath={
            isFromOrder ? "/home" : isFromCart ? "/cart" : "/user/myorder"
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
                Complete your payment to process your order.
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
            <LockIcon sx={{ fontSize: 16, color: "#16a34a" }} />

            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Secure Cashfree Payment Gateway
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
                  Payment Method
                </Typography>
              </Stack>

              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: 14,
                  mb: 3,
                }}
              >
                Choose a preferred option. You can select the final payment
                method in Cashfree checkout.
              </Typography>

              <Alert
                severity={isPaid ? "success" : isFailed ? "error" : "warning"}
                sx={{ mb: 3, borderRadius: 2 }}
              >
                Payment Status: {payment.Payment_Status}
              </Alert>

              <RadioGroup
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
              >
                <Stack spacing={2}>
                  {paymentOptions.map((option) => {
                    const selected = paymentMethod === option.value;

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
                                <Typography fontWeight={700} color="#1e293b">
                                  {option.label}
                                </Typography>

                                <Typography
                                  variant="caption"
                                  sx={{ color: "text.secondary" }}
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
                    <Typography fontWeight={700}>{paymentMethod}</Typography>

                    <Typography
                      variant="caption"
                      sx={{ color: "text.secondary" }}
                    >
                      Payment will be completed securely through Cashfree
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

              {isPaid ? (
                <Alert severity="success" sx={{ mt: 3 }}>
                  Your payment is already completed successfully.
                </Alert>
              ) : (
                <>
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
                      ? "Processing Payment..."
                      : isFailed
                        ? `Retry Payment ₹${formatPrice(order.grandTotal)}`
                        : `Pay Now ₹${formatPrice(order.grandTotal)}`}
                  </Button>
                </>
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
                <SecurityIcon sx={{ color: "#16a34a", fontSize: 18 }} />

                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    textAlign: "center",
                  }}
                >
                  You will be redirected to Cashfree's secure checkout to
                  complete payment.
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
                    color={statusColor[payment.Payment_Status] || "default"}
                    icon={
                      payment.Payment_Status === "Paid" ? (
                        <CheckCircleOutlineIcon />
                      ) : undefined
                    }
                    sx={{ fontWeight: 700 }}
                  />
                </Stack>
              </Box>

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

              <Stack spacing={2}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
                    Subtotal
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.subtotal)}
                  </Typography>
                </Stack>

                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
                    Tax
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(order.taxAmount)}
                  </Typography>
                </Stack>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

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

                <Typography variant="h5" fontWeight={900} color="#4f46e5">
                  ₹{formatPrice(order.grandTotal)}
                </Typography>
              </Stack>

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
                    <Typography fontWeight={800} fontSize={14} color="#166534">
                      Safe & Secure Checkout
                    </Typography>

                    <Typography variant="caption" sx={{ color: "#166534" }}>
                      Your payment is securely handled by Cashfree.
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Button
                fullWidth
                variant="text"
                onClick={() => navigate("/user/myorders")}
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
