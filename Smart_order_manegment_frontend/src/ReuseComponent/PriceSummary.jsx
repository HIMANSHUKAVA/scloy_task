
import React, { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function PriceSummary({
  price = 0,
  quantity = 1,
  tax = 0,
  productId,
}) {
  const [buttonDisabled, setButtonDisabled] = useState(false);

  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  const priceValue = Number(price) || 0;
  const quantityValue = Number(quantity) || 1;
  const taxValue = Number(tax) || 0;

  const { subtotal, taxAmount, grandTotal } = useMemo(() => {
    const calculatedSubtotal = priceValue * quantityValue;
    const calculatedTax = Number(
      ((calculatedSubtotal * taxValue) / 100).toFixed(2)
    );
    const calculatedTotal = Number(
      (calculatedSubtotal + calculatedTax).toFixed(2)
    );

    return {
      subtotal: calculatedSubtotal,
      taxAmount: calculatedTax,
      grandTotal: calculatedTotal,
    };
  }, [priceValue, quantityValue, taxValue]);

  const formatPrice = (value) => {
    return Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleCreateOrder = async () => {
    if (buttonDisabled) return;

    if (!productId || !api_url) {
      Swal.fire({
        icon: "error",
        title: "Unable to Place Order",
        text: "Product or API information is missing.",
        confirmButtonColor: "#d32f2f",
      });
      return;
    }

    if (
      !Number.isFinite(priceValue) ||
      priceValue <= 0 ||
      !Number.isInteger(quantityValue) ||
      quantityValue < 1 ||
      !Number.isFinite(taxValue) ||
      taxValue < 0
    ) {
      Swal.fire({
        icon: "error",
        title: "Invalid Order Details",
        text: "Please check the product price, quantity and tax.",
        confirmButtonColor: "#d32f2f",
      });
      return;
    }

    setButtonDisabled(true);

    try {
      const orderData = {
        id: productId,
        quantity: quantityValue,
        taxAmount,
      };

      const res = await axios.post(
        `${api_url}/order/user/ordercreate`,
        orderData,
        {
          withCredentials: true,
        }
      );

      const orderId = res.data?.deta?._id;

      if (!orderId) {
        throw new Error(
          res.data?.message || "Order ID was not returned by the server."
        );
      }

      await Swal.fire({
        icon: "success",
        title: "Order Placed!",
        text:
          res.data?.message ||
          "Your order has been placed successfully.",
        confirmButtonColor: "#2e7d32",
      });

      navigate(`/user/payment/${orderId}`);
    } catch (error) {
      console.error("Create Order Error:", error);

      Swal.fire({
        icon: "error",
        title: "Order Failed!",
        text:
          error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again.",
        confirmButtonColor: "#d32f2f",
      });
    } finally {
      setButtonDisabled(false);
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        border: "1px solid #e2e8f0",
        borderRadius: 3,
        mt: 1,
      }}
    >
      <Typography
        variant="h6"
        sx={{
          fontWeight: "bold",
          mb: 3,
        }}
      >
        Price Summary
      </Typography>

      <Stack spacing={2}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography sx={{ color: "text.secondary" }}>
            Price
          </Typography>

          <Typography sx={{ fontWeight: 600 }}>
            ₹{formatPrice(priceValue)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography sx={{ color: "text.secondary" }}>
            Quantity
          </Typography>

          <Typography sx={{ fontWeight: 600 }}>
            {quantityValue}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography sx={{ color: "text.secondary" }}>
            Subtotal
          </Typography>

          <Typography sx={{ fontWeight: 600 }}>
            ₹{formatPrice(subtotal)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Typography sx={{ color: "text.secondary" }}>
            Tax ({taxValue}%)
          </Typography>

          <Typography sx={{ fontWeight: 600 }}>
            ₹{formatPrice(taxAmount)}
          </Typography>
        </Box>

        <Divider />

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography sx={{ fontWeight: "bold" }}>
            Grand Total
          </Typography>

          <Typography
            variant="h6"
            sx={{
              color: "success.main",
              fontWeight: "bold",
            }}
          >
            ₹{formatPrice(grandTotal)}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="outlined"
          disabled={buttonDisabled || !productId}
          onClick={handleCreateOrder}
          startIcon={
            buttonDisabled ? (
              <CircularProgress size={18} color="inherit" />
            ) : undefined
          }
          sx={{
            textTransform: "none",
            fontWeight: 700,
            transition: "all 0.3s ease",
            "&:hover": {
              bgcolor: "#0d47a1",
              transform: "translateY(-2px)",
              boxShadow: 4,
              color: "#fff",
            },
          }}
        >
          {buttonDisabled ? "Order Processing..." : "Place Order"}
        </Button>
      </Stack>
    </Paper>
  );
}
