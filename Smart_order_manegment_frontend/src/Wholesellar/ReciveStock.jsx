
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
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";

import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import HistoryIcon from "@mui/icons-material/History";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";

import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function ReciveStock() {
  const [sellar, setsellar] = useState([]);
  const [selectedPO, setSelectedPO] = useState("");
  const [receiveQty, setReceiveQty] = useState({});
  const [selectedStatus, setSelectedStatus] = useState("");

  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const selectedOrder = sellar.find(
    (item) => item._id === selectedPO
  );

  // ================= LOAD PURCHASE ORDERS =================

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
          er.response?.data?.message ||
            "Purchase Orders load nahi hue",
          "error"
        );
      });
  }, []);

  // ================= QUANTITY CALCULATIONS =================

  const totalOrdered =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(item.Quantity || 0),
      0
    ) || 0;

  const totalReceived =
    selectedOrder?.Products?.reduce(
      (sum, item) =>
        sum + Number(item.Received_Quantity || 0),
      0
    ) || 0;

  const totalCurrentReceive =
    selectedOrder?.Products?.reduce(
      (sum, item) =>
        sum + Number(receiveQty[item._id] || 0),
      0
    ) || 0;

  const remainingQuantity = Math.max(
    totalOrdered - totalReceived - totalCurrentReceive,
    0
  );

  // ================= SELECT PURCHASE ORDER =================

  const handleSelectPO = (value) => {
    setSelectedPO(value);
    setReceiveQty({});

    const order = sellar.find(
      (item) => item._id === value
    );

    setSelectedStatus(order?.Status || "");
  };

  // ================= RECEIVE QUANTITY CHANGE =================

  const handleReceiveQty = (id, value, pending) => {
    if (value === "") {
      setReceiveQty((prev) => ({
        ...prev,
        [id]: "",
      }));
      return;
    }

    const quantity = Number(value);

    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      quantity > pending
    ) {
      return;
    }

    setReceiveQty((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // ================= STATUS UPDATE =================

  const handlselectedstatus = async (id, status) => {
    if (!id) {
      Swal.fire(
        "Error",
        "Please select Purchase Order",
        "error"
      );
      return;
    }

    if (!status) {
      Swal.fire(
        "Error",
        "Please select Status",
        "error"
      );
      return;
    }

    if (!selectedOrder) return;

    if (selectedOrder.Status === "Cancelled") {
      Swal.fire(
        "Error",
        "Cancelled Purchase Order cannot be updated",
        "error"
      );
      return;
    }

    if (selectedOrder.Status === "Received") {
      Swal.fire(
        "Error",
        "Received Purchase Order cannot be updated",
        "error"
      );
      return;
    }

    if (
      selectedOrder.Status === "Partially Received" &&
      status === "Cancelled"
    ) {
      Swal.fire(
        "Error",
        "Partially Received Purchase Order cannot be cancelled because some stock has already been received.",
        "error"
      );
      return;
    }

    if (
      ["Partially Received", "Received"].includes(status)
    ) {
      Swal.fire(
        "Error",
        "This status is automatically updated when stock is received.",
        "error"
      );
      return;
    }

    if (!["Ordered", "Cancelled"].includes(status)) {
      Swal.fire(
        "Error",
        "Invalid status update",
        "error"
      );
      return;
    }

    try {
      // CANCEL PURCHASE ORDER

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
          }
        );

        setsellar((prev) =>
          prev.map((item) =>
            item._id === id
              ? {
                  ...item,
                  Status: "Cancelled",
                }
              : item
          )
        );

        setSelectedStatus("Cancelled");
        setReceiveQty({});

        await Swal.fire({
          title: "Cancelled!",
          text:
            res.data.message ||
            "Purchase Order Cancelled Successfully",
          icon: "success",
        });

        return;
      }

      // NORMAL STATUS UPDATE

      const res = await axios.put(
        `http://localhost:5600/purchase/updatepurchaseorder/${id}`,
        { Status: status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedStatus =
        res.data.data?.Status || status;

      setsellar((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                Status: updatedStatus,
              }
            : item
        )
      );

      setSelectedStatus(updatedStatus);

      await Swal.fire({
        title: "Success!",
        text:
          res.data.message ||
          "Purchase Order Status Updated Successfully",
        icon: "success",
      });
    } catch (er) {
      Swal.fire({
        title: "Error!",
        text:
          er.response?.data?.message ||
          "Something went wrong",
        icon: "error",
      });
    }
  };

  // ================= CONFIRM RECEIVE STOCK =================

  const Handlrecivestock = async () => {
    if (!selectedOrder) {
      Swal.fire(
        "Error",
        "Please select a Purchase Order",
        "error"
      );
      return;
    }

    if (selectedStatus !== selectedOrder.Status) {
      Swal.fire(
        "Error!",
        "Please update the current status first by clicking Update button.",
        "error"
      );
      return;
    }

    if (
      !["Ordered", "Partially Received"].includes(
        selectedOrder.Status
      )
    ) {
      Swal.fire(
        "Error!",
        `Current status is ${selectedOrder.Status}. Please update the status to Ordered first.`,
        "error"
      );
      return;
    }

    const productsToReceive =
      selectedOrder.Products.filter(
        (item) =>
          Number(receiveQty[item._id] || 0) > 0
      ).map((item) => ({
        Product_ID: item.Product_ID,
        Received_Quantity: Number(
          receiveQty[item._id]
        ),
      }));

    if (productsToReceive.length === 0) {
      Swal.fire(
        "Error",
        "Please enter receive quantity",
        "error"
      );
      return;
    }

    // FRONTEND QUANTITY VALIDATION

    for (const item of productsToReceive) {
      const product = selectedOrder.Products.find(
        (p) =>
          p.Product_ID.toString() ===
          item.Product_ID.toString()
      );

      const pending =
        Number(product.Quantity) -
        Number(product.Received_Quantity || 0);

      if (
        !Number.isInteger(item.Received_Quantity) ||
        item.Received_Quantity < 1 ||
        item.Received_Quantity > pending
      ) {
        Swal.fire(
          "Error",
          `Invalid receive quantity for ${product.Product_Name}. Pending quantity is ${pending}.`,
          "error"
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
        }
      );

      const updatedOrder = res.data.data;

      if (updatedOrder) {
        setsellar((prev) =>
          prev.map((item) =>
            item._id === selectedOrder._id
              ? updatedOrder
              : item
          )
        );

        setSelectedStatus(updatedOrder.Status);
      }

      setReceiveQty({});

      await Swal.fire({
        title: "Success!",
        text:
          res.data.message ||
          "Stock received successfully!",
        icon: "success",
        confirmButtonColor: "#2e7d32",
      });

      navigate("/admin/home");
    } catch (er) {
      Swal.fire({
        title: "Error!",
        text:
          er.response?.data?.message ||
          "Something went wrong!",
        icon: "error",
        confirmButtonColor: "#d32f2f",
      });
    }
  };

  // ================= STATUS CHIP =================

  const getStatusColor = (status) => {
    switch (status) {
      case "Received":
        return {
          bgcolor: "#e7f7ed",
          color: "#21834b",
        };

      case "Cancelled":
        return {
          bgcolor: "#fdecec",
          color: "#d14343",
        };

      case "Partially Received":
        return {
          bgcolor: "#fff4df",
          color: "#bd790c",
        };

      case "Ordered":
        return {
          bgcolor: "#e9f3ff",
          color: "#2685e8",
        };

      default:
        return {
          bgcolor: "#eeecff",
          color: "#6254e8",
        };
    }
  };

  // ================= COMMON PAPER STYLE =================

  const cardStyle = {
    p: { xs: 2, sm: 2.5, md: 3 },
    borderRadius: 3,
    border: "1px solid #e7e8f0",
    boxShadow: "0 4px 18px rgba(30,35,90,0.035)",
    height: "100%",
    boxSizing: "border-box",
  };

  // ================= UI =================

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          bgcolor: "#f7f7fc",
          p: {
            xs: 1.5,
            sm: 2,
            md: 3,
            lg: 3.5,
          },
          boxSizing: "border-box",
          overflowX: "hidden",
        }}
      >
        {/* ================= HEADER ================= */}

        <Box mb={{ xs: 2.5, md: 3.5 }}>
          <Button
            variant="text"
            size="small"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              mb: 2,
              color: "#6254e8",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": {
                bgcolor: "#eeecff",
              },
            }}
          >
            Back
          </Button>

          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
          >
            <Box
              display="flex"
              alignItems="center"
              gap={{ xs: 1.5, sm: 2 }}
            >
              <Box
                sx={{
                  width: { xs: 48, sm: 58 },
                  height: { xs: 48, sm: 58 },
                  borderRadius: 3,
                  bgcolor: "#eeecff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Inventory2OutlinedIcon
                  sx={{
                    fontSize: { xs: 28, sm: 34 },
                    color: "#6254e8",
                  }}
                />
              </Box>

              <Box minWidth={0}>
                <Typography
                  fontWeight={800}
                  color="#191944"
                  sx={{
                    fontSize: {
                      xs: 23,
                      sm: 28,
                      md: 32,
                    },
                  }}
                >
                  Receive Stock
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{
                    fontSize: {
                      xs: 12,
                      sm: 14,
                    },
                  }}
                >
                  Receive products and update inventory stock
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: { xs: "none", sm: "block" },
                bgcolor: "#fff",
                px: 2,
                py: 1.2,
                borderRadius: 2,
                border: "1px solid #e7e8f0",
              }}
            >
              <Typography
                fontSize={11}
                color="#9295a7"
                fontWeight={600}
              >
                INVENTORY MANAGEMENT
              </Typography>

              <Typography
                fontSize={13}
                color="#6254e8"
                fontWeight={700}
              >
                Purchase / Receiving
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* ================= PURCHASE ORDER STATUS ================= */}

        <Paper
          elevation={0}
          sx={{
            ...cardStyle,
            mb: 3,
          }}
        >
          <Box
            display="flex"
            alignItems="center"
            gap={1.5}
            mb={3}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "#eeecff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DescriptionOutlinedIcon
                sx={{ color: "#6254e8" }}
              />
            </Box>

            <Box>
              <Typography
                fontWeight={750}
                fontSize={17}
                color="#202342"
              >
                Purchase Order Status
              </Typography>

              <Typography
                fontSize={12}
                color="#9295a7"
              >
                Select purchase order and manage its status
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={5} sx={{width:"250px"}}>
              <FormControl fullWidth>
                <InputLabel>Select Purchase Order</InputLabel>

                <Select
                  value={selectedPO}
                  label="Select Purchase Order"
                  onChange={(e) =>
                    handleSelectPO(e.target.value)
                  }
                  sx={{
                    borderRadius: 2,
                    bgcolor: "#fafaff",
                  }}
                >
                  {sellar.map((item) => (
                    <MenuItem
                      key={item._id}
                      value={item._id}
                    >
                      {item.PO_Number} |{" "}
                      {item.Wholesaler_ID?.Wholesaler_Name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6} md={4} sx={{width:"250px"}}>
              <FormControl fullWidth>
                <InputLabel>Select Status</InputLabel>

                <Select
                  value={selectedStatus}
                  label="Select Status"
                  onChange={(e) =>
                    setSelectedStatus(e.target.value)
                  }
                  disabled={
                    !selectedOrder ||
                    ["Received", "Cancelled"].includes(
                      selectedOrder.Status
                    )
                  }
                  sx={{
                    borderRadius: 2,
                    bgcolor: "#fafaff",
                  }}
                >
                  <MenuItem value="Draft">
                    Draft
                  </MenuItem>

                  <MenuItem value="Ordered">
                    Ordered
                  </MenuItem>

                  <MenuItem value="Partially Received">
                    Partially Received
                  </MenuItem>

                  <MenuItem value="Cancelled">
                    Cancelled
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="contained"
                disabled={
                  !selectedPO ||
                  selectedStatus === selectedOrder?.Status ||
                  ["Received", "Cancelled"].includes(
                    selectedOrder?.Status
                  )
                }
                onClick={() =>
                  handlselectedstatus(
                    selectedPO,
                    selectedStatus
                  )
                }
                sx={{
                  height: 56,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#6254e8",
                  boxShadow:
                    "0 4px 12px rgba(98,84,232,0.18)",
                  "&:hover": {
                    bgcolor: "#5142c5",
                  },
                  "&.Mui-disabled": {
                    bgcolor: "#e7e7ed",
                    color: "#999",
                  },
                }}
              >
                Update Status
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* ================= ORDER & SUPPLIER DETAILS ================= */}

        <Grid
          container
          spacing={{ xs: 2, md: 3 }}
          mb={3}
          alignItems="stretch"
        >
          {/* PURCHASE ORDER INFORMATION */}

          <Grid item xs={12} md={7}>
            <Paper
              elevation={0}
              sx={cardStyle}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1.5}
                mb={3}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2,
                    bgcolor: "#eeecff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <DescriptionOutlinedIcon
                    sx={{ color: "#6254e8" }}
                  />
                </Box>

                <Box>
                  <Typography
                    fontWeight={750}
                    fontSize={17}
                    color="#202342"
                  >
                    Purchase Order Information
                  </Typography>

                  <Typography
                    fontSize={12}
                    color="#9295a7"
                  >
                    Order overview and delivery information
                  </Typography>
                </Box>
              </Box>

              <Grid
                container
                spacing={{ xs: 1.5, sm: 2 }}
              >
                {[
                  {
                    label: "PO Number",
                    value: selectedOrder?.PO_Number,
                  },
                  {
                    label: "Order Date",
                    value: selectedOrder?.Order_Date
                      ? new Date(
                          selectedOrder.Order_Date
                        ).toLocaleDateString("en-IN")
                      : "-",
                  },
                  {
                    label: "Expected Delivery",
                    value: selectedOrder?.Expected_Delivery_Date
                      ? new Date(
                          selectedOrder.Expected_Delivery_Date
                        ).toLocaleDateString("en-IN")
                      : "-",
                  },
                ].map((item) => (
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    key={item.label}
                  >
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: "#f8f8fd",
                        borderRadius: 2,
                        minHeight: 85,
                        height: "100%",
                        boxSizing: "border-box",
                      }}
                    >
                      <Typography
                        fontSize={12}
                        color="#9295a7"
                        mb={1}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        fontSize={14}
                        fontWeight={700}
                        color="#252744"
                        sx={{
                          overflowWrap: "anywhere",
                        }}
                      >
                        {item.value || "-"}
                      </Typography>
                    </Box>
                  </Grid>
                ))}

                <Grid item xs={12}>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: "#f8f8fd",
                      borderRadius: 2,
                    }}
                  >
                    <Typography
                      fontSize={12}
                      color="#9295a7"
                      mb={1}
                    >
                      Current PO Status
                    </Typography>

                    <Chip
                      label={
                        selectedOrder?.Status ||
                        "Not Selected"
                      }
                      size="small"
                      sx={{
                        ...getStatusColor(
                          selectedOrder?.Status
                        ),
                        fontWeight: 700,
                        borderRadius: 1.5,
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SUPPLIER DETAILS */}

          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={cardStyle}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1.5}
                mb={3}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2,
                    bgcolor: "#e9f3ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BusinessOutlinedIcon
                    sx={{ color: "#2685e8" }}
                  />
                </Box>

                <Box>
                  <Typography
                    fontWeight={750}
                    fontSize={17}
                    color="#202342"
                  >
                    Supplier Details
                  </Typography>

                  <Typography
                    fontSize={12}
                    color="#9295a7"
                  >
                    Supplier contact information
                  </Typography>
                </Box>
              </Box>

              <Typography
                fontWeight={750}
                fontSize={17}
                color="#252744"
                mb={2}
                sx={{ overflowWrap: "anywhere" }}
              >
                {selectedOrder?.Wholesaler_ID?.Wholesaler_Name ||
                  "-"}
              </Typography>

              {[
                {
                  label: "Company",
                  value:
                    selectedOrder?.Wholesaler_ID?.Company_Name,
                },
                {
                  label: "Contact Person",
                  value:
                    selectedOrder?.Wholesaler_ID?.Contact_person,
                },
                {
                  label: "Mobile Number",
                  value:
                    selectedOrder?.Wholesaler_ID?.Mobile_number,
                },
                {
                  label: "Email",
                  value:
                    selectedOrder?.Wholesaler_ID?.Email,
                },
                {
                  label: "Address",
                  value:
                    selectedOrder?.Wholesaler_ID?.Address,
                },
              ].map((item, index) => (
                <React.Fragment key={item.label}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    gap={2}
                    py={1.3}
                  >
                    <Typography
                      fontSize={13}
                      color="#9295a7"
                      sx={{
                        flexShrink: 0,
                      }}
                    >
                      {item.label}
                    </Typography>

                    <Typography
                      fontSize={13}
                      fontWeight={600}
                      color="#30334d"
                      textAlign="right"
                      sx={{
                        overflowWrap: "anywhere",
                        minWidth: 0,
                      }}
                    >
                      {item.value || "-"}
                    </Typography>
                  </Box>

                  {index !== 4 && (
                    <Divider
                      sx={{ borderColor: "#f0f0f5" }}
                    />
                  )}
                </React.Fragment>
              ))}
            </Paper>
          </Grid>
        </Grid>

        {/* ================= PRODUCT RECEIVING TABLE ================= */}

        <Paper
          elevation={0}
          sx={{
            ...cardStyle,
            mb: 3,
            height: "auto",
          }}
        >
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={2}
            mb={3}
          >
            <Box
              display="flex"
              alignItems="center"
              gap={1.5}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  bgcolor: "#e9f3ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Inventory2OutlinedIcon
                  sx={{ color: "#2685e8" }}
                />
              </Box>

              <Box>
                <Typography
                  fontWeight={750}
                  fontSize={17}
                  color="#202342"
                >
                  Product Receiving Details
                </Typography>

                <Typography
                  fontSize={12}
                  color="#9295a7"
                >
                  Enter received quantity for each product
                </Typography>
              </Box>
            </Box>

            {selectedOrder && (
              <Chip
                label={`${selectedOrder.Products?.length || 0} Products`}
                size="small"
                sx={{
                  bgcolor: "#eeecff",
                  color: "#6254e8",
                  fontWeight: 700,
                }}
              />
            )}
          </Box>

          <TableContainer
            sx={{
              width: "100%",
              overflowX: "auto",
              border: "1px solid #ededf4",
              borderRadius: 2,
              "&::-webkit-scrollbar": {
                height: 6,
              },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "#c9c5ed",
                borderRadius: 5,
              },
            }}
          >
            <Table
              sx={{
                minWidth: {
                  xs: 750,
                  sm: 750,
                },
              }}
            >
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#eeecff",
                    "& th": {
                      fontWeight: 750,
                      color: "#444266",
                      fontSize: 13,
                      py: 2,
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #e5e2ff",
                    },
                  }}
                >
                  {[
                    "#",
                    "Product",
                    "Ordered Qty",
                    "Received Qty",
                    "Pending Qty",
                    "Receive Now",
                  ].map((heading) => (
                    <TableCell key={heading}>
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              {selectedOrder &&
                [
                  "Ordered",
                  "Partially Received",
                  "Received",
                ].includes(selectedOrder.Status) && (
                  <TableBody>
                    {selectedOrder.Products?.map(
                      (item, index) => {
                        const alreadyReceived = Number(
                          item.Received_Quantity || 0
                        );

                        const pending =
                          Number(item.Quantity) -
                          alreadyReceived;

                        return (
                          <TableRow
                            key={item._id}
                            sx={{
                              "& td": {
                                py: 2,
                                fontSize: 13,
                                borderBottom:
                                  "1px solid #f0f0f5",
                              },
                              "&:hover": {
                                bgcolor: "#fafaff",
                              },
                            }}
                          >
                            <TableCell>
                              <Typography
                                fontWeight={600}
                                color="#9295a7"
                              >
                                {index + 1}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography
                                fontWeight={700}
                                color="#30334d"
                              >
                                {item.Product_Name}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography fontWeight={600}>
                                {item.Quantity}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Typography
                                fontWeight={700}
                                color="#21834b"
                              >
                                {alreadyReceived}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Chip
                                size="small"
                                label={pending}
                                sx={{
                                  bgcolor:
                                    pending > 0
                                      ? "#fff4df"
                                      : "#e7f7ed",
                                  color:
                                    pending > 0
                                      ? "#bd790c"
                                      : "#21834b",
                                  fontWeight: 700,
                                  borderRadius: 1.5,
                                }}
                              />
                            </TableCell>

                            <TableCell>
                              <TextField
                                type="number"
                                size="small"
                                value={
                                  receiveQty[item._id] || ""
                                }
                                placeholder="Receive Qty"
                                onChange={(e) =>
                                  handleReceiveQty(
                                    item._id,
                                    e.target.value,
                                    pending
                                  )
                                }
                                inputProps={{
                                  min: 0,
                                  max: pending,
                                  step: 1,
                                }}
                                disabled={
                                  pending <= 0 ||
                                  selectedOrder.Status ===
                                    "Received"
                                }
                                sx={{
                                  width: {
                                    xs: 120,
                                    sm: 145,
                                  },
                                  "& .MuiOutlinedInput-root": {
                                    borderRadius: 2,
                                    bgcolor: "#fafaff",
                                  },
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        );
                      }
                    )}
                  </TableBody>
                )}
            </Table>
          </TableContainer>

          {!selectedOrder && (
            <Box
              textAlign="center"
              py={5}
            >
              <Inventory2OutlinedIcon
                sx={{
                  fontSize: 45,
                  color: "#c8c8d8",
                  mb: 1,
                }}
              />

              <Typography
                fontWeight={700}
                color="#777b91"
              >
                No Purchase Order Selected
              </Typography>

              <Typography
                fontSize={13}
                color="#a0a2b2"
                mt={0.5}
              >
                Please select a Purchase Order to view receiving details.
              </Typography>
            </Box>
          )}

          {selectedOrder &&
            ![
              "Ordered",
              "Partially Received",
              "Received",
            ].includes(selectedOrder.Status) && (
              <Box
                textAlign="center"
                py={4}
              >
                <Typography
                  fontWeight={600}
                  color="#777b91"
                >
                  Current status: {selectedOrder.Status}
                </Typography>

                <Typography
                  fontSize={13}
                  color="#a0a2b2"
                  mt={1}
                >
                  Please update the status to Ordered before receiving stock.
                </Typography>
              </Box>
            )}
        </Paper>

        {/* ================= RECEIVING SUMMARY ================= */}

        <Paper
          elevation={0}
          sx={{
            ...cardStyle,
            mb: 3,
            height: "auto",
          }}
        >
          <Box
            display="flex"
            alignItems="center"
            gap={1.5}
            mb={3}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: "#e9f3ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <HistoryIcon
                sx={{ color: "#2685e8" }}
              />
            </Box>

            <Box>
              <Typography
                fontWeight={750}
                fontSize={17}
                color="#202342"
              >
                Receiving Summary
              </Typography>

              <Typography
                fontSize={12}
                color="#9295a7"
              >
                Overview of stock receiving quantities
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            {[
              {
                label: "Total Ordered Quantity",
                value: totalOrdered,
                color: "#6254e8",
                bg: "#eeecff",
              },
              {
                label: "Already Received",
                value: totalReceived,
                color: "#21834b",
                bg: "#e7f7ed",
              },
              {
                label: "Current Receive",
                value: totalCurrentReceive,
                color: "#2685e8",
                bg: "#e9f3ff",
              },
              {
                label: "Remaining Quantity",
                value: remainingQuantity,
                color: "#bd790c",
                bg: "#fff4df",
              },
            ].map((item) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                key={item.label}
              >
                <Box
                  sx={{
                    p: 2.5,
                    height: "100%",
                    boxSizing: "border-box",
                    borderRadius: 2.5,
                    bgcolor: item.bg,
                    border: "1px solid",
                    borderColor: `${item.color}25`,
                  }}
                >
                  <Typography
                    fontSize={12}
                    fontWeight={600}
                    color="#777b91"
                    mb={1.5}
                  >
                    {item.label}
                  </Typography>

                  <Typography
                    fontSize={{
                      xs: 26,
                      sm: 30,
                    }}
                    fontWeight={800}
                    color={item.color}
                  >
                    {item.value}
                  </Typography>

                  <Typography
                    fontSize={11}
                    color="#85899e"
                    mt={0.5}
                  >
                    Units
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* ================= FOOTER ACTIONS ================= */}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: 3,
            border: "1px solid #e5e5f2",
            display: "flex",
            flexDirection: {
              xs: "column-reverse",
              sm: "row",
            },
            justifyContent: "space-between",
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            gap: 2,
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <Button
            fullWidth
            variant="outlined"
            startIcon={<DescriptionOutlinedIcon />}
            onClick={() =>
              navigate("/admin/viewpurchaseorder")
            }
            sx={{
              maxWidth: {
                sm: 240,
              },
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1.4,
              fontWeight: 700,
              borderColor: "#d8d8e8",
              color: "#555773",
              "&:hover": {
                borderColor: "#6254e8",
                bgcolor: "#f8f7ff",
              },
            }}
          >
            View Purchase Order
          </Button>

          <Button
            fullWidth
            variant="contained"
            startIcon={<CheckCircleOutlineIcon />}
            disabled={
              !selectedPO ||
              totalCurrentReceive <= 0 ||
              ![
                "Ordered",
                "Partially Received",
              ].includes(selectedOrder?.Status)
            }
            onClick={Handlrecivestock}
            sx={{
              maxWidth: {
                sm: 270,
              },
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1.4,
              fontWeight: 700,
              bgcolor: "#6254e8",
              boxShadow:
                "0 5px 15px rgba(98,84,232,0.2)",
              "&:hover": {
                bgcolor: "#5142c5",
              },
              "&.Mui-disabled": {
                bgcolor: "#e7e7ed",
                color: "#999",
              },
            }}
          >
            Confirm Receive Stock
          </Button>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
