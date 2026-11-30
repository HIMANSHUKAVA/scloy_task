import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import HistoryIcon from "@mui/icons-material/History";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function ReciveStock() {
  const [sellar, setsellar] = useState([]);
  const [selectedPO, setSelectedPO] = useState("");
  const [receiveQty, setReceiveQty] = useState({});
  const [selectedStatus, setSelectedStatus] = useState("");

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const selectedOrder = sellar.find((item) => item._id === selectedPO);

  // Load Purchase Orders
  useEffect(() => {
    axios
      .get("http://localhost:5600/purchase/viewpurchaseorder", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setsellar(res.data.data);
      })
      .catch((er) => {
        console.log(er);

        Swal.fire(
          "Error",
          er.response?.data?.message || "Purchase Orders load nahi hue",
          "error",
        );
      });
  }, []);

  // Total Ordered Quantity
  const totalOrdered =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(item.Quantity || 0),
      0,
    ) || 0;

  // Total Already Received
  const totalReceived =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(item.Received_Quantity || 0),
      0,
    ) || 0;

  // Total Current Receive
  const totalCurrentReceive =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(receiveQty[item._id] || 0),
      0,
    ) || 0;

  // Select Purchase Order
  const handleSelectPO = (value) => {
    setSelectedPO(value);
    setReceiveQty({});

    const order = sellar.find((item) => item._id === value);

    setSelectedStatus(order?.Status || "");
  };

  // Receive Quantity Change
  const handleReceiveQty = (id, value, pending) => {
    if (value === "") {
      setReceiveQty((prev) => ({
        ...prev,
        [id]: "",
      }));
      return;
    }

    const quantity = Number(value);

    if (!Number.isInteger(quantity) || quantity < 0 || quantity > pending) {
      return;
    }

    setReceiveQty((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // Update Purchase Order Status

// Update Purchase Order Status
const handlselectedstatus = async (id, status) => {
  if (!id) {
    Swal.fire("Error", "Please select Purchase Order", "error");
    return;
  }

  if (!status) {
    Swal.fire("Error", "Please select Status", "error");
    return;
  }

  if (!selectedOrder) return;

  // Already Cancelled
  if (selectedOrder.Status === "Cancelled") {
    Swal.fire(
      "Error",
      "Cancelled Purchase Order cannot be updated",
      "error",
    );
    return;
  }

  // Already Received
  if (selectedOrder.Status === "Received") {
    Swal.fire(
      "Error",
      "Received Purchase Order cannot be updated",
      "error",
    );
    return;
  }

  // Partially Received PO cannot be cancelled
  if (
    selectedOrder.Status === "Partially Received" &&
    status === "Cancelled"
  ) {
    Swal.fire(
      "Error",
      "Partially Received Purchase Order cannot be cancelled because some stock has already been received.",
      "error",
    );
    return;
  }

  // Partially Received and Received are automatic statuses
  if (["Partially Received", "Received"].includes(status)) {
    Swal.fire(
      "Error",
      "This status is automatically updated when stock is received.",
      "error",
    );
    return;
  }

  // Only Ordered and Cancelled can be manually selected
  if (!["Ordered", "Cancelled"].includes(status)) {
    Swal.fire("Error", "Invalid status update", "error");
    return;
  }

  try {
    // Cancel Purchase Order
    if (status === "Cancelled") {
      const confirm = await Swal.fire({
        title: "Cancel Purchase Order?",
        text: "Are you sure you want to cancel this Purchase Order?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Cancel",
        cancelButtonText: "No",
        confirmButtonColor: "#d32f2f",
      });

      if (!confirm.isConfirmed) return;

      const res = await axios.put(
        `http://localhost:5600/purchase/cancelpurchaseorder/${id}`,
        { Status: "Cancelled" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setsellar((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                Status: "Cancelled",
              }
            : item,
        ),
      );

      setSelectedStatus("Cancelled");
      setReceiveQty({});

      await Swal.fire({
        title: "Cancelled!",
        text: res.data.message || "Purchase Order Cancelled Successfully",
        icon: "success",
      });

      return;
    }

    // Normal Status Update API
    const res = await axios.put(
      `http://localhost:5600/purchase/updatepurchaseorder/${id}`,
      { Status: status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const updatedStatus = res.data.data?.Status || status;

    setsellar((prev) =>
      prev.map((item) =>
        item._id === id
          ? {
              ...item,
              Status: updatedStatus,
            }
          : item,
      ),
    );

    setSelectedStatus(updatedStatus);

    await Swal.fire({
      title: "Success!",
      text: res.data.message || "Purchase Order Status Updated Successfully",
      icon: "success",
    });
  } catch (er) {
    Swal.fire({
      title: "Error!",
      text: er.response?.data?.message || "Something went wrong",
      icon: "error",
    });
  }
};

  // Confirm Receive Stock
  const Handlrecivestock = async () => {
    if (!selectedOrder) {
      Swal.fire("Error", "Please select a Purchase Order", "error");
      return;
    }

    // Check whether selected status is actually updated
    if (selectedStatus !== selectedOrder.Status) {
      Swal.fire(
        "Error!",
        "Please update the current status first by clicking Update button.",
        "error",
      );
      return;
    }

    // Only Ordered and Partially Received are allowed
    if (!["Ordered", "Partially Received"].includes(selectedOrder.Status)) {
      Swal.fire(
        "Error!",
        `Current status is ${selectedOrder.Status}. Please update the status to Ordered first.`,
        "error",
      );
      return;
    }

    // Only products with Receive Now quantity greater than 0
    const productsToReceive = selectedOrder.Products.filter(
      (item) => Number(receiveQty[item._id] || 0) > 0,
    ).map((item) => ({
      Product_ID: item.Product_ID,
      Received_Quantity: Number(receiveQty[item._id]),
    }));

    if (productsToReceive.length === 0) {
      Swal.fire("Error", "Please enter receive quantity", "error");
      return;
    }

    // Frontend quantity validation
    for (const item of productsToReceive) {
      const product = selectedOrder.Products.find(
        (p) => p.Product_ID.toString() === item.Product_ID.toString(),
      );

      const pending =
        Number(product.Quantity) - Number(product.Received_Quantity || 0);

      if (
        !Number.isInteger(item.Received_Quantity) ||
        item.Received_Quantity < 1 ||
        item.Received_Quantity > pending
      ) {
        Swal.fire(
          "Error",
          `Invalid receive quantity for ${product.Product_Name}. Pending quantity is ${pending}.`,
          "error",
        );
        return;
      }
    }

    try {
      const confirm = await Swal.fire({
        title: "Confirm Receive Stock?",
        text: "Are you sure you want to receive this stock?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, Receive",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#2e7d32",
      });

      if (!confirm.isConfirmed) return;

      const res = await axios.put(
        `http://localhost:5600/purchase/receivepurchaseorder/${selectedOrder._id}`,
        {
          Products: productsToReceive,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Update local PO data
      const updatedOrder = res.data.data;

      if (updatedOrder) {
        setsellar((prev) =>
          prev.map((item) =>
            item._id === selectedOrder._id ? updatedOrder : item,
          ),
        );

        setSelectedStatus(updatedOrder.Status);
      }

      setReceiveQty({});

      await Swal.fire({
        title: "Success!",
        text: res.data.message || "Stock received successfully!",
        icon: "success",
        confirmButtonColor: "#2e7d32",
      });

      navigate("/admin/home");
    } catch (er) {
      Swal.fire({
        title: "Error!",
        text: er.response?.data?.message || "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#d32f2f",
      });
    }
  };

  return (
    <>
      <AdminDrawer>
        <Box
          sx={{
            p: { xs: 2, md: 3 },
            bgcolor: "#f7f7fc",
            minHeight: "100vh",
          }}
        >
          {/* Header */}
          <Box mb={3}>
            <Button
              variant="outlined"
              sx={{ mb: 2, textTransform: "none" }}
              onClick={() => navigate(-1)}
            >
              ← Back
            </Button>

            <Box display="flex" alignItems="center" gap={2}>
              <Inventory2OutlinedIcon sx={{ fontSize: 42, color: "#6554e8" }} />

              <Box>
                <Typography variant="h4" fontWeight={700} color="#191944">
                  Receive Stock
                </Typography>

                <Typography color="text.secondary">
                  Receive products and update inventory stock
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Purchase Order Selection */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
            <Typography fontWeight={700} mb={2}>
              Purchase Order Status
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} md={5}>
                <FormControl fullWidth>
                  <InputLabel>Select Purchase Order</InputLabel>

                  <Select
                    value={selectedPO}
                    label="Select Purchase Order"
                    onChange={(e) => handleSelectPO(e.target.value)}
                  >
                    {sellar.map((item) => (
                      <MenuItem key={item._id} value={item._id}>
                        {item.PO_Number} | {item.Wholesaler_ID?.Wholesaler_Name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={5}>
                <FormControl fullWidth>
                  <InputLabel>Select Status</InputLabel>

                  <Select
                    value={selectedStatus}
                    label="Select Status"
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={
                      !selectedOrder ||
                      ["Received", "Cancelled"].includes(selectedOrder.Status)
                    }
                  >
                    <MenuItem value="Draft">Draft</MenuItem>
                    <MenuItem value="Ordered">Ordered</MenuItem>
                    <MenuItem value="Partially Received">
                      Partially Received
                    </MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={2}>
                <Button
                  fullWidth
                  variant="contained"
                  sx={{ height: 56 }}
                  disabled={
                    !selectedPO ||
                    selectedStatus === selectedOrder?.Status ||
                    ["Received", "Cancelled"].includes(selectedOrder?.Status)
                  }
                  onClick={() =>
                    handlselectedstatus(selectedPO, selectedStatus)
                  }
                >
                  Update
                </Button>
              </Grid>
            </Grid>
          </Paper>

          {/* Order Details */}
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} md={8}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #e5e5f2",
                }}
              >
                <Typography fontWeight={700} fontSize={18} mb={2}>
                  Purchase Order Information
                </Typography>

                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary" variant="body2">
                      PO Number
                    </Typography>
                    <Typography fontWeight={600}>
                      {selectedOrder?.PO_Number || "-"}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary" variant="body2">
                      Order Date
                    </Typography>
                    <Typography fontWeight={600}>
                      {selectedOrder?.Order_Date
                        ? new Date(selectedOrder.Order_Date).toLocaleDateString(
                            "en-IN",
                          )
                        : "-"}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary" variant="body2">
                      Expected Delivery
                    </Typography>
                    <Typography fontWeight={600}>
                      {selectedOrder?.Expected_Delivery_Date
                        ? new Date(
                            selectedOrder.Expected_Delivery_Date,
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Typography color="text.secondary" variant="body2">
                      PO Status
                    </Typography>
                    <Typography fontWeight={600}>
                      {selectedOrder?.Status || "-"}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>

            {/* Supplier Details */}
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: "100%",
                  borderRadius: 3,
                  border: "1px solid #e5e5f2",
                }}
              >
                <Box display="flex" gap={1} alignItems="center" mb={2}>
                  <BusinessOutlinedIcon color="primary" />
                  <Typography fontWeight={700} fontSize={18}>
                    Supplier Details
                  </Typography>
                </Box>

                <Typography fontWeight={700}>
                  {selectedOrder?.Wholesaler_ID?.Wholesaler_Name || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary" mt={1}>
                  Company: {selectedOrder?.Wholesaler_ID?.Company_Name || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary" mt={1}>
                  Contact Person:{" "}
                  {selectedOrder?.Wholesaler_ID?.Contact_person || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary" mt={1}>
                  Mobile Number:{" "}
                  {selectedOrder?.Wholesaler_ID?.Mobile_number || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary" mt={1}>
                  Email: {selectedOrder?.Wholesaler_ID?.Email || "-"}
                </Typography>

                <Typography variant="body2" color="text.secondary" mt={1}>
                  Address: {selectedOrder?.Wholesaler_ID?.Address || "-"}
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Product Receiving Table */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 3,
              border: "1px solid #e5e5f2",
            }}
          >
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <Inventory2OutlinedIcon color="primary" />

              <Typography fontWeight={700} fontSize={19}>
                Product Receiving Details
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#eeecff" }}>
                    {[
                      "#",
                      "Product",
                      "Ordered Qty",
                      "Received Qty",
                      "Pending Qty",
                      "Receive Now",
                    ].map((heading) => (
                      <TableCell
                        key={heading}
                        sx={{
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                {selectedOrder &&
                  ["Ordered", "Partially Received", "Received"].includes(
                    selectedOrder.Status,
                  ) && (
                    <TableBody>
                      {selectedOrder.Products?.map((item, index) => {
                        const alreadyReceived = Number(
                          item.Received_Quantity || 0,
                        );

                        const pending = Number(item.Quantity) - alreadyReceived;

                        return (
                          <TableRow key={item._id}>
                            <TableCell>{index + 1}</TableCell>

                            <TableCell>{item.Product_Name}</TableCell>

                            <TableCell>{item.Quantity}</TableCell>

                            <TableCell>{alreadyReceived}</TableCell>

                            <TableCell>{pending}</TableCell>

                            <TableCell>
                              <TextField
                                type="number"
                                size="small"
                                value={receiveQty[item._id] || ""}
                                placeholder="Receive Qty"
                                onChange={(e) =>
                                  handleReceiveQty(
                                    item._id,
                                    e.target.value,
                                    pending,
                                  )
                                }
                                inputProps={{
                                  min: 0,
                                  max: pending,
                                  step: 1,
                                }}
                                disabled={
                                  pending <= 0 ||
                                  selectedOrder.Status === "Received"
                                }
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  )}
              </Table>
            </TableContainer>

            {!selectedOrder && (
              <Typography color="text.secondary" textAlign="center" p={3}>
                Please select a Purchase Order
              </Typography>
            )}

            {selectedOrder &&
              !["Ordered", "Partially Received", "Received"].includes(
                selectedOrder.Status,
              ) && (
                <Typography color="text.secondary" textAlign="center" p={3}>
                  Current status is {selectedOrder.Status}. Please update status
                  to Ordered first.
                </Typography>
              )}
          </Paper>

          {/* Receiving Summary */}
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} md={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  border: "1px solid #e5e5f2",
                  height: "100%",
                }}
              >
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <HistoryIcon color="primary" />

                  <Typography fontWeight={700} fontSize={18}>
                    Receiving Summary
                  </Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography color="text.secondary">
                    Total Ordered Quantity
                  </Typography>

                  <Typography fontWeight={600}>{totalOrdered}</Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography color="text.secondary">
                    Already Received
                  </Typography>

                  <Typography fontWeight={600}>{totalReceived}</Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" mb={2}>
                  <Typography color="text.secondary">
                    Current Receive
                  </Typography>

                  <Typography fontWeight={700} color="success.main">
                    {totalCurrentReceive}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Footer Actions */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={2}
          >
            <Button
              variant="outlined"
              startIcon={<DescriptionOutlinedIcon />}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 3,
                py: 1.3,
              }}

              onClick={()=>{
                navigate("/admin/viewpurchaseorder")
              }}
            >
              View Purchase Order
            </Button>

            <Button
              variant="contained"
              startIcon={<CheckCircleOutlineIcon />}
              disabled={
                !selectedPO ||
                totalCurrentReceive <= 0 ||
                !["Ordered", "Partially Received"].includes(
                  selectedOrder?.Status,
                )
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                py: 1.3,
                bgcolor: "#6254e8",
                "&:hover": {
                  bgcolor: "#5142c5",
                },
              }}
              onClick={Handlrecivestock}
            >
              Confirm Receive Stock
            </Button>
          </Box>
        </Box>
      </AdminDrawer>
    </>
  );
}
