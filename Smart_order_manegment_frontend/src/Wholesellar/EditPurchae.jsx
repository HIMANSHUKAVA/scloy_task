import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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

  const [order, setorder] = useState(null);
  const [loading, setloading] = useState(true);
  const [saving, setsaving] = useState(false);

  useEffect(() => {
    axios
      .get(`http://localhost:5600/purchase/viewpurchaseorder/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        setorder(res.data.data);
      })
      .catch((er) => {
        console.log(er.message);
      })
      .finally(() => {
        setloading(false);
      });
  }, [id]);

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
        `http://localhost:5600/purchase/updatequantity/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      await Swal.fire({
        title: "Updated!",
        text: res.data.message || "Purchase Order updated successfully.",
        icon: "success",
        confirmButtonColor: "#6254e8",
      });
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
        <Box display="flex" justifyContent="center" mt={10}>
          <CircularProgress />
        </Box>
      </AdminDrawer>
    );
  }

  if (!order) {
    return (
      <AdminDrawer>
        <Typography p={3}>Purchase Order not found</Typography>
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
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={3}
        >
          <Box>
            <Typography variant="h5" fontWeight={700} color="#20243a">
              Edit Purchase Order
            </Typography>

            <Typography color="text.secondary" mt={0.5}>
              Update ordered product quantities
            </Typography>
          </Box>

          <Chip label={order.Status} color="primary" variant="outlined" />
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
          <Stack direction="row" alignItems="center" spacing={1} mb={3}>
            <ReceiptLongOutlinedIcon color="primary" />
            <Typography fontWeight={700} fontSize={17}>
              Purchase Order Details
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                PO Number
              </Typography>
              <Typography fontWeight={600} mt={0.5}>
                {order.PO_Number}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Supplier
              </Typography>
              <Typography fontWeight={600} mt={0.5}>
                {order.Wholesaler_ID?.Wholesaler_Name || "Supplier"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Order Date
              </Typography>
              <Typography fontWeight={600} mt={0.5}>
                {order.Order_Date
                  ? new Date(order.Order_Date).toLocaleDateString()
                  : "-"}
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography color="text.secondary" fontSize={13}>
                Expected Delivery
              </Typography>
              <Typography fontWeight={600} mt={0.5}>
                {order.Expected_Delivery_Date
                  ? new Date(order.Expected_Delivery_Date).toLocaleDateString()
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
          <Stack direction="row" alignItems="center" spacing={1} mb={3}>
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
                      ₹{Number(item.Purchase_Price).toLocaleString("en-IN")}
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        size="small"
                        value={item.Quantity}
                        onChange={(e) =>
                          handleQuantityChange(index, e.target.value)
                        }
                        inputProps={{ min: 1, step: 1 }}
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
        <Grid container justifyContent="flex-end">
          <Grid item xs={12} sm={8} md={5} lg={4}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: "1px solid #e8eaf0",
              }}
            >
              <Typography fontWeight={700} fontSize={17} mb={2}>
                Order Summary
              </Typography>

              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography fontWeight={600}>
                    ₹{subtotal.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Tax ({tax}%)</Typography>
                  <Typography fontWeight={600}>
                    ₹{taxAmount.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Divider />

                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={700}>Grand Total</Typography>
                  <Typography fontWeight={700} color="primary.main">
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
          justifyContent="flex-end"
          spacing={2}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => window.history.back()}
            sx={{ textTransform: "none", borderRadius: 2 }}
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
              "&:hover": { bgcolor: "#5142c5" },
            }}
          >
            {saving ? "Updating..." : "Update Purchase Order"}
          </Button>
        </Stack>
      </Box>
    </AdminDrawer>
  );
}
