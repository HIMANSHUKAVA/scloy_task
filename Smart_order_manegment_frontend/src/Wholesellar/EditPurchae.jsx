
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminDrawer from "../Admin/AdminDrawer";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import CircularProgress from "@mui/material/CircularProgress";

import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

import Swal from "sweetalert2";

export default function EditPurchae() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setorder] = useState(null);
  const [loading, setloading] = useState(true);
  const [saving, setsaving] = useState(false);

  const api_url = import.meta.env.VITE_API_URL;

  // Fetch Purchase Order
  const fetchPurchaseOrder = useCallback(async () => {
    setloading(true);

    try {
      const res = await axios.get(
        `${api_url}/purchase/viewpurchaseorder/${id}`,
        {
          withCredentials: true,
        },
      );

      setorder(res.data.data);
    } catch (er) {
      console.error("Error fetching purchase order:", er);
      setorder(null);
    } finally {
      setloading(false);
    }
  }, [api_url, id]);

  useEffect(() => {
    fetchPurchaseOrder();
  }, [fetchPurchaseOrder]);

  // Quantity Change
  const handleQuantityChange = (index, value) => {
    setorder((prev) => ({
      ...prev,
      Products: prev.Products.map((item, i) =>
        i === index
          ? {
              ...item,
              Quantity: value,
            }
          : item,
      ),
    }));
  };

  // Summary
  const subtotal =
    order?.Products?.reduce(
      (sum, item) =>
        sum + Number(item.Purchase_Price || 0) * Number(item.Quantity || 0),
      0,
    ) || 0;

  const tax = Number(order?.Tax || 0);
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  // Update Purchase Order
  const handleUpdate = async () => {
    const result = await Swal.fire({
      title: "Update Purchase Order?",
      text: "Are you sure you want to update this Purchase Order?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#6254e8",
      cancelButtonColor: "#d33",
    });

    if (!result.isConfirmed) return;

    try {
      setsaving(true);

      const data = {
        Products: order.Products.map((item) => ({
          Product_ID: item.Product_ID,
          Quantity: Number(item.Quantity),
        })),
      };

      const res = await axios.put(
        `${api_url}/purchase/updatequantity/${id}`,
        data,
        {
          withCredentials: true,
        },
      );

      await Swal.fire({
        title: "Updated!",
        text: res.data.message || "Purchase Order updated successfully.",
        icon: "success",
        confirmButtonColor: "#6254e8",
      });

      await fetchPurchaseOrder();
    } catch (error) {
      Swal.fire({
        title: "Update Failed!",
        text:
          error.response?.data?.message ||
          error.message ||
          "Something went wrong",
        icon: "error",
        confirmButtonColor: "#6254e8",
      });
    } finally {
      setsaving(false);
    }
  };

  if (loading) {
    return (
      <AdminDrawer>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 10,
          }}
        >
          <CircularProgress />
        </Box>
      </AdminDrawer>
    );
  }

  if (!order) {
    return (
      <AdminDrawer>
        <Typography sx={{ p: 3 }}>
          Purchase Order not found
        </Typography>
      </AdminDrawer>
    );
  }

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f7f8fc",
          minHeight: "100vh",
        }}
      >
        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              fontWeight={700}
              color="#20243a"
            >
              Edit Purchase Order
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 0.5 }}
            >
              Update ordered product quantities
            </Typography>
          </Box>

          <Chip
            label={order.Status}
            color="primary"
            variant="outlined"
          />
        </Stack>

        {/* PO Details */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: "1px solid #e8eaf0",
            mb: 3,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              mb: 3,
            }}
          >
            <ReceiptLongOutlinedIcon color="primary" />

            <Typography fontWeight={700} fontSize={17}>
              Purchase Order Details
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                PO Number
              </Typography>

              <Typography
                fontWeight={600}
                sx={{ mt: 0.5 }}
              >
                {order.PO_Number}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                Supplier
              </Typography>

              <Typography
                fontWeight={600}
                sx={{ mt: 0.5 }}
              >
                {order.Wholesaler_ID?.Wholesaler_Name || "Supplier"}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                Order Date
              </Typography>

              <Typography
                fontWeight={600}
                sx={{ mt: 0.5 }}
              >
                {order.Order_Date
                  ? new Date(order.Order_Date).toLocaleDateString()
                  : "-"}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                Expected Delivery
              </Typography>

              <Typography
                fontWeight={600}
                sx={{ mt: 0.5 }}
              >
                {order.Expected_Delivery_Date
                  ? new Date(
                      order.Expected_Delivery_Date,
                    ).toLocaleDateString()
                  : "-"}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Products */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: "1px solid #e8eaf0",
            mb: 3,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              mb: 3,
            }}
          >
            <Inventory2OutlinedIcon color="primary" />

            <Typography fontWeight={700} fontSize={17}>
              Ordered Products
            </Typography>
          </Stack>

          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f7f8fc" }}>
                  <TableCell>
                    <b>Product</b>
                  </TableCell>

                  <TableCell>
                    <b>Purchase Price</b>
                  </TableCell>

                  <TableCell>
                    <b>Quantity</b>
                  </TableCell>

                  <TableCell>
                    <b>Total</b>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {order.Products?.map((item, index) => (
                  <TableRow key={item._id || index}>
                    <TableCell>
                      <Typography fontWeight={600}>
                        {item.Product_Name}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      ₹{Number(item.Purchase_Price || 0).toLocaleString("en-IN")}
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        size="small"
                        value={item.Quantity}
                        onChange={(e) =>
                          handleQuantityChange(index, e.target.value)
                        }
                        slotProps={{
                          htmlInput: {
                            min: 1,
                            step: 1,
                          },
                        }}
                        sx={{ width: 110 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={600}>
                        ₹
                        {(
                          Number(item.Purchase_Price || 0) *
                          Number(item.Quantity || 0)
                        ).toLocaleString("en-IN")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>

        {/* Summary */}
        <Grid
          container
          sx={{ justifyContent: "flex-end" }}
        >
          <Grid size={{ xs: 12, sm: 8, md: 5, lg: 4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: "1px solid #e8eaf0",
              }}
            >
              <Typography
                fontWeight={700}
                fontSize={17}
                sx={{ mb: 2 }}
              >
                Order Summary
              </Typography>

              <Stack spacing={2}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography color="text.secondary">
                    Subtotal
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{subtotal.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography color="text.secondary">
                    Tax ({tax}%)
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{taxAmount.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Divider />

                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Typography fontWeight={700}>
                    Grand Total
                  </Typography>

                  <Typography
                    fontWeight={700}
                    color="primary.main"
                  >
                    ₹{grandTotal.toLocaleString("en-IN")}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        {/* Actions */}
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "flex-end",
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            Back
          </Button>

          <Button
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            onClick={handleUpdate}
            disabled={saving}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 4,
              py: 1.2,
              bgcolor: "#6254e8",
              "&:hover": {
                bgcolor: "#5142c5",
              },
            }}
          >
            {saving ? "Updating..." : "Update Purchase Order"}
          </Button>
        </Stack>
      </Box>
    </AdminDrawer>
  );
}
