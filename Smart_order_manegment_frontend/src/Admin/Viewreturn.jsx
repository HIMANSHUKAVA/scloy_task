import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminDrawer from "./AdminDrawer";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

// SweetAlert ko MUI Dialog ke upar show karne ke liye
const fireSwal = (options) => {
  return Swal.fire({
    ...options,
    didOpen: (popup) => {
      if (options.didOpen) {
        options.didOpen(popup);
      }

      const container = popup.closest(".swal2-container");

      if (container) {
        container.style.zIndex = "20000";
      }
    },
  });
};

export default function Viewreturn() {
  const navigate = useNavigate();

  const [deta, setdeta] = useState([]);
  const [rowperpage, setrowperpage] = useState(5);
  const [page, setpage] = useState(0);
  const [serch, setserch] = useState("");
  const [status, setstatus] = useState("All");
  const [requesttype, setrequesttype] = useState("All");

  const [loading, setloading] = useState(false);
  const [actionloading, setactionloading] = useState(false);

  const [selected, setselected] = useState(null);
  const [opendialog, setopendialog] = useState(false);

  const [openrejectdialog, setopenrejectdialog] = useState(false);
  const [rejectreason, setrejectreason] = useState("");

  // =====================================
  // GET PRODUCT FROM ORDER
  // =====================================

  const getproduct = (item) => {
    const productId = item?.Product_ID?._id || item?.Product_ID;

    const products = Array.isArray(item?.Order_ID?.products)
      ? item.Order_ID.products
      : [];

    return (
      products.find((product) => {
        const currentId = product?.productId?._id || product?.productId;

        return productId && String(currentId) === String(productId);
      }) || null
    );
  };

  // =====================================
  // AUTOMATIC REFUND AMOUNT CALCULATION
  // =====================================

  const getrefundamount = (item) => {
    const product = getproduct(item);

    if (!product) return 0;

    const orderSubtotal = Number(item?.Order_ID?.subtotal || 0);
    const paidAmount = Number(item?.Payment_ID?.Grand_Total || 0);

    const productTotal = Number(
      product.total ||
        Number(product.price || 0) * Number(product.quantity || 0),
    );

    if (orderSubtotal <= 0 || paidAmount <= 0 || productTotal <= 0) {
      return 0;
    }

    return Number(((paidAmount * productTotal) / orderSubtotal).toFixed(2));
  };
  // =====================================
  // FETCH RETURNS
  // =====================================

  const fetchreturns = async () => {
    try {
      setloading(true);

      const res = await api.get("/r/api/admin/returns");

      const records = Array.isArray(res.data.data) ? res.data.data : [];

      setdeta(records);

      setselected((previous) => {
        if (!previous?._id) return previous;

        return records.find((item) => item._id === previous._id) || previous;
      });

      return records;
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRmV0Y2ggUmV0dXJuIEVycm9yOiIsIGVycm9yKQ==__*/;

      fireSwal({
        icon: "error",
        title: "Unable to Load Returns",
        text:
          error.response?.data?.message ||
          "Something went wrong while fetching return requests.",
      });

      return [];
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    fetchreturns();
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filterreturns = useMemo(() => {
    const search = serch.toLowerCase().trim();

    return deta.filter((item) => {
      const product = getproduct(item);

      const values = [
        item?._id,
        item?.User_ID?.username,
        item?.User_ID?.name,
        item?.User_ID?.Email,
        item?.Order_ID?.orderNumber,
        item?.Order_ID?._id,
        product?.name,
        product?.productName,
        product?.sku,
        item?.Request_Type,
        item?.Reason,
        item?.Status,
      ];

      const searchmatch =
        !search ||
        values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        );

      const statusmatch = status === "All" || item?.Status === status;

      const typematch =
        requesttype === "All" || item?.Request_Type === requesttype;

      return searchmatch && statusmatch && typematch;
    });
  }, [deta, serch, status, requesttype]);

  useEffect(() => {
    setpage(0);
  }, [serch, status, requesttype, rowperpage]);

  const paginatedreturns = useMemo(() => {
    const start = page * rowperpage;

    return filterreturns.slice(start, start + rowperpage);
  }, [filterreturns, page, rowperpage]);

  // =====================================
  // STATUS COLOR
  // =====================================

  const getstatuscolor = (value) => {
    switch (value) {
      case "Completed":
        return "success";

      case "Rejected":
      case "Cancelled":
        return "error";

      case "Approved":
      case "Product Received":
        return "info";

      case "Requested":
      case "Pending":
        return "warning";

      default:
        return "default";
    }
  };

  // =====================================
  // VIEW DETAILS
  // =====================================

  const handleview = (item) => {
    setselected(item);
    setopendialog(true);
  };

  // =====================================
  // COMMON ACTION
  // =====================================

  const handleaction = async (id, endpoint, title, message, body = {}) => {
    if (!id || actionloading) return;

    const result = await fireSwal({
      icon: "question",
      title,
      text: message,
      showCancelButton: true,
      confirmButtonText: "Yes, Continue",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed) return;

    try {
      setactionloading(true);

      const res = await api.put(endpoint, body);

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: "success",
        title: "Success",
        text: res.data.message || "Action completed successfully.",
      });
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiUmV0dXJuIEFjdGlvbiBFcnJvcjoiLCBlcnJvcik=__*/;

      fireSwal({
        icon: "error",
        title: "Action Failed",
        text:
          error.response?.data?.message || "Unable to complete this action.",
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // APPROVE RETURN
  // =====================================

  const handleapprove = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/approve/${id}`,
      "Approve Return Request?",
      "Are you sure you want to approve this request?",
    );
  };

  // =====================================
  // OPEN REJECT DIALOG
  // =====================================

  const handlerejectopen = () => {
    setrejectreason("");
    setopenrejectdialog(true);
  };

  // =====================================
  // REJECT RETURN
  // =====================================

  const handlereject = async () => {
    if (!selected?._id || !rejectreason.trim() || actionloading) {
      fireSwal({
        icon: "warning",
        title: "Reason Required",
        text: "Please enter a reason for rejecting this return request.",
      });

      return;
    }

    try {
      setactionloading(true);

      const res = await api.put(`/r/api/admin/return/reject/${selected._id}`, {
        Admin_Reason: rejectreason.trim(),
      });

      setopenrejectdialog(false);

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === selected._id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: "success",
        title: "Request Rejected",
        text: res.data.message || "Return request rejected successfully.",
      });
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiUmVqZWN0IFJldHVybiBFcnJvcjoiLCBlcnJvcik=__*/;

      fireSwal({
        icon: "error",
        title: "Reject Failed",
        text:
          error.response?.data?.message || "Unable to reject return request.",
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // MARK PRODUCT RECEIVED
  // =====================================

  const handleproductreceived = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/received/${id}`,
      "Confirm Product Received?",
      "Confirm that the returned product has been received.",
    );
  };

  // =====================================
  // COMPLETE REPLACEMENT
  // =====================================

  const handlecomplete = (id) => {
    handleaction(
      id,
      `/r/api/admin/return/complete/${id}`,
      "Complete Replacement?",
      "Confirm that the replacement process has been completed.",
    );
  };

  // =====================================
  // CREATE CASHFREE REFUND
  // =====================================

  const handlecreaterefund = async () => {
    if (!selected?._id || actionloading) return;

    const amount = getrefundamount(selected);

    if (!Number.isFinite(amount) || amount <= 0) {
      fireSwal({
        icon: "warning",
        title: "Invalid Refund Amount",
        text: "Refund amount could not be calculated from the order details.",
      });

      return;
    }

    const result = await fireSwal({
      icon: "question",
      title: "Initiate Cashfree Refund?",
      html: `
        <div style="font-size:15px;margin-top:8px">
          Refund amount:
          <strong style="font-size:20px;color:#16a34a">
            ₹${amount.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </strong>
          <br/>
          <span style="font-size:13px;color:#64748b">
            Refund will be initiated to the original payment method through Cashfree.
          </span>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Initiate Refund",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#16a34a",
    });

    if (!result.isConfirmed) return;

    try {
      setactionloading(true);
      const res = await api.post("/r/api/admin/refund/create", {
        Return_Request_ID: selected._id,
        Refund_Method: "Original Payment",
        Admin_Notes: "Customer return refund",
      });

      const records = await fetchreturns();

      const latest = records.find((item) => item._id === selected._id);

      if (latest) {
        setselected(latest);
      }

      fireSwal({
        icon: res.data.success === false ? "warning" : "success",
        title:
          res.data.success === false
            ? "Refund Creation Issue"
            : "Cashfree Refund Initiated",
        text:
          res.data.message ||
          "Refund request has been sent to Cashfree successfully.",
      });
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ3JlYXRlIFJlZnVuZCBFcnJvcjoiLCBlcnJvcik=__*/;

      fireSwal({
        icon: "error",
        title: "Refund Failed",
        text:
          error.response?.data?.message ||
          "Unable to initiate Cashfree refund.",
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalreturns = deta.length;

  const requestedreturns = deta.filter(
    (item) => item?.Status === "Requested" || item?.Status === "Pending",
  ).length;

  const approvedreturns = deta.filter(
    (item) => item?.Status === "Approved",
  ).length;

  const receivedreturns = deta.filter(
    (item) => item?.Status === "Product Received",
  ).length;

  const completedreturns = deta.filter(
    (item) => item?.Status === "Completed",
  ).length;

  const rejectedreturns = deta.filter(
    (item) => item?.Status === "Rejected",
  ).length;

  const selectedProduct = selected ? getproduct(selected) : null;

  const selectedRefundAmount = selected ? getrefundamount(selected) : 0;

  // =====================================
  // UI
  // =====================================

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          bgcolor: "#f8fafc",
          minHeight: "100vh",
        }}
      >
        {/* HEADER */}

        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "user request" },
          ]}
        />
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
            <Typography variant="h5" fontWeight={800} color="#111827">
              Return Management
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Manage customer return and replacement requests
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={fetchreturns}
              disabled={loading || actionloading}
              sx={{
                bgcolor: "#4f46e5",
                "&:hover": { bgcolor: "#4338ca" },
                borderRadius: 2,
                textTransform: "none",
                px: 3,
              }}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={<ReceiptLongIcon />}
              onClick={() => navigate("/admin/viewrefund")}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 2.5,
              }}
            >
              Refund View
            </Button>
          </Stack>
        </Stack>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            { label: "Total Requests", value: totalreturns, color: "#4f46e5" },
            { label: "Requested", value: requestedreturns, color: "#d97706" },
            { label: "Approved", value: approvedreturns, color: "#2563eb" },
            {
              label: "Product Received",
              value: receivedreturns,
              color: "#0891b2",
            },
            { label: "Completed", value: completedreturns, color: "#16a34a" },
            { label: "Rejected", value: rejectedreturns, color: "#dc2626" },
          ].map((card) => (
            <Grid key={card.label} size={{ xs: 6, sm: 4, md: 2 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: "1px solid #e5e7eb",
                  borderRadius: 3,
                  bgcolor: "#fff",
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  fontWeight={600}
                >
                  {card.label}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  sx={{ color: card.color, mt: 1 }}
                >
                  {card.value}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* FILTERS */}

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            mb: 3,
            bgcolor: "#fff",
          }}
        >
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search return, product, order..."
                value={serch}
                onChange={(e) => setserch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Return Status"
                value={status}
                onChange={(e) => setstatus(e.target.value)}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Requested">Requested</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Product Received">Product Received</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Request Type"
                value={requesttype}
                onChange={(e) => setrequesttype(e.target.value)}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="Return">Return</MenuItem>
                <MenuItem value="Replacement">Replacement</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* TABLE */}

        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
            bgcolor: "#fff",
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={800}>
              Return Requests
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {filterreturns.length} records found
            </Typography>
          </Box>

          <Divider />

          {loading ? (
            <Box
              sx={{
                py: 8,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <CircularProgress />

              <Typography sx={{ mt: 2 }} color="text.secondary">
                Loading return requests...
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 950 }}>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Return ID</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Order</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Product</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Request Type</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Reason</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>

                    <TableCell align="center" sx={{ fontWeight: 800 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedreturns.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Box sx={{ py: 5 }}>
                          <Typography fontWeight={700}>
                            No return requests found
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            Try changing your search or filters.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedreturns.map((item) => {
                      const product = getproduct(item);

                      return (
                        <TableRow key={item._id} hover>
                          <TableCell>
                            <Typography fontWeight={700}>
                              {item?._id || "N/A"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={600}>
                              {item?.Order_ID?.orderNumber ||
                                item?.Order_ID?._id ||
                                "N/A"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={700}>
                              {product?.name ||
                                product?.productName ||
                                item?.Product_ID?.productName ||
                                "N/A"}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {product?.sku || item?.Product_ID?.sku || ""}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={item?.Request_Type || "N/A"}
                              color={
                                item?.Request_Type === "Return"
                                  ? "warning"
                                  : "info"
                              }
                              variant="outlined"
                            />
                          </TableCell>

                          <TableCell>
                            <Typography
                              fontWeight={600}
                              sx={{ maxWidth: 180 }}
                              noWrap
                            >
                              {item?.Reason || "N/A"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={item?.Status || "N/A"}
                              color={getstatuscolor(item?.Status)}
                            />
                          </TableCell>

                          <TableCell align="center">
                            <Tooltip title="View Details">
                              <IconButton
                                color="primary"
                                onClick={() => handleview(item)}
                              >
                                <VisibilityIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <Divider />

          <TablePagination
            component="div"
            count={filterreturns.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(event) =>
              setrowperpage(Number(event.target.value))
            }
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>

        {/* RETURN DETAILS DIALOG */}

        <Dialog
          open={opendialog}
          onClose={() => {
            if (!actionloading) setopendialog(false);
          }}
          fullWidth
          maxWidth="md"
          sx={{
            zIndex: (theme) => theme.zIndex.modal,
          }}
        >
          {selected && (
            <>
              <DialogTitle sx={{ fontWeight: 800 }}>
                Return Request Details
              </DialogTitle>

              <DialogContent dividers>
                <Grid container spacing={3}>
                  {[
                    {
                      label: "Return Request ID",
                      value: selected?._id || "N/A",
                    },
                    {
                      label: "Order Number",
                      value:
                        selected?.Order_ID?.orderNumber ||
                        selected?.Order_ID?._id ||
                        "N/A",
                    },
                    {
                      label: "Product",
                      value:
                        selectedProduct?.name ||
                        selectedProduct?.productName ||
                        selected?.Product_ID?.productName ||
                        "N/A",
                    },
                    {
                      label: "Product SKU",
                      value:
                        selectedProduct?.sku ||
                        selected?.Product_ID?.sku ||
                        "N/A",
                    },
                    {
                      label: "Return Quantity",
                      value:
                        selected?.Return_Quantity ??
                        selectedProduct?.quantity ??
                        "N/A",
                    },
                    {
                      label: "Request Type",
                      value: selected?.Request_Type || "N/A",
                    },
                    {
                      label: "Reason",
                      value: selected?.Reason || "N/A",
                    },
                    {
                      label: "Request Date",
                      value: selected?.createdAt
                        ? new Date(selected.createdAt).toLocaleString()
                        : "N/A",
                    },
                    {
                      label: "Refund Status",
                      value: selected?.Refund_Status || "N/A",
                    },
                    {
                      label: "Refund ID",
                      value:
                        selected?.Refund_ID?._id ||
                        selected?.Refund_ID ||
                        "N/A",
                    },
                  ].map((field) => (
                    <Grid key={field.label} size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        {field.label}
                      </Typography>

                      <Typography
                        fontWeight={700}
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {field.value}
                      </Typography>
                    </Grid>
                  ))}

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Description
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Description || "N/A"}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Return Status
                    </Typography>

                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={selected?.Status || "N/A"}
                        color={getstatuscolor(selected?.Status)}
                      />
                    </Box>
                  </Grid>

                  {selected?.Images?.length > 0 && (
                    <Grid size={{ xs: 12 }}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={700}
                        sx={{ mb: 1 }}
                      >
                        Return Images
                      </Typography>

                      <Grid container spacing={2}>
                        {selected.Images.map((image, index) => (
                          <Grid
                            key={`${image}-${index}`}
                            size={{ xs: 6, sm: 4, md: 3 }}
                          >
                            <Box
                              component="img"
                              src={`http://localhost:5600/uploads/products/${encodeURIComponent(image)}`}
                              alt={`Return image ${index + 1}`}
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                              sx={{
                                width: "100%",
                                height: 130,
                                objectFit: "cover",
                                borderRadius: 2,
                                border: "1px solid #e5e7eb",
                              }}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                  )}
                </Grid>
              </DialogContent>

              <DialogActions
                sx={{
                  p: 2,
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Button
                  color="inherit"
                  onClick={() => setopendialog(false)}
                  disabled={actionloading}
                >
                  Close
                </Button>

                {selected?.Status === "Requested" && (
                  <>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<CancelIcon />}
                      disabled={actionloading}
                      onClick={handlerejectopen}
                    >
                      Reject
                    </Button>

                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      disabled={actionloading}
                      onClick={() => handleapprove(selected._id)}
                    >
                      Approve
                    </Button>
                  </>
                )}

                {selected?.Status === "Approved" && (
                  <Button
                    variant="contained"
                    color="info"
                    startIcon={<CheckCircleIcon />}
                    disabled={actionloading}
                    onClick={() => handleproductreceived(selected._id)}
                  >
                    Mark Product Received
                  </Button>
                )}

                {selected?.Status === "Product Received" &&
                  selected?.Request_Type === "Return" &&
                  !selected?.Refund_ID && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CurrencyRupeeIcon />}
                      disabled={actionloading || selectedRefundAmount <= 0}
                      onClick={handlecreaterefund}
                    >
                      Create Refund ₹
                      {selectedRefundAmount.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </Button>
                  )}

                {selected?.Status === "Product Received" &&
                  selected?.Request_Type === "Replacement" && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      disabled={actionloading}
                      onClick={() => handlecomplete(selected._id)}
                    >
                      Complete Replacement
                    </Button>
                  )}

                {selected?.Refund_ID && (
                  <Chip color="info" label="Refund Record Created" />
                )}
              </DialogActions>

              {actionloading && (
                <Box sx={{ pb: 2, textAlign: "center" }}>
                  <CircularProgress size={24} />
                </Box>
              )}
            </>
          )}
        </Dialog>

        {/* REJECT DIALOG */}

        <Dialog
          open={openrejectdialog}
          onClose={() => {
            if (!actionloading) setopenrejectdialog(false);
          }}
          fullWidth
          maxWidth="xs"
          sx={{
            zIndex: (theme) => theme.zIndex.modal + 1,
          }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            Reject Return Request
          </DialogTitle>

          <DialogContent>
            <TextField
              fullWidth
              multiline
              minRows={3}
              margin="normal"
              label="Rejection Reason"
              placeholder="Enter reason for rejecting this request..."
              value={rejectreason}
              onChange={(event) => setrejectreason(event.target.value)}
            />
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              color="inherit"
              disabled={actionloading}
              onClick={() => setopenrejectdialog(false)}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              disabled={actionloading || !rejectreason.trim()}
              onClick={handlereject}
            >
              Reject Request
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
