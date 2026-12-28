import React, { useEffect, useMemo, useState } from "react";
import AdminDrawer from "./AdminDrawer";
import api from "../axiosInstance";
import Swal from "sweetalert2";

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
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PageHeader from "../ReuseComponent/PageHeader";

export default function Viewrefund() {
  const [deta, setdeta] = useState([]);
  const [rowperpage, setrowperpage] = useState(5);
  const [page, setpage] = useState(0);
  const [serch, setserch] = useState("");

  const [status, setstatus] = useState("All");
  const [refundmethod, setrefundmethod] = useState("All");

  const [loading, setloading] = useState(false);
  const [actionloading, setactionloading] = useState(false);

  const [selected, setselected] = useState(null);
  const [opendialog, setopendialog] = useState(false);

  // =====================================
  // GET ID
  // =====================================

  const getid = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
      return String(value._id || value.productId || "");
    }

    return String(value);
  };

  // =====================================
  // GET REFUND PRODUCT
  // =====================================

  const getrefundproduct = (item) => {
    const orderProducts = Array.isArray(item?.Order_ID?.products)
      ? item.Order_ID.products
      : [];

    const returnProductId = getid(item?.Return_Request_ID?.Product_ID);

    const matchedProduct = orderProducts.find((product) => {
      const orderProductId = getid(product?.productId);
      const orderProductMongoId = getid(product?._id);

      return (
        returnProductId &&
        (orderProductId === returnProductId ||
          orderProductMongoId === returnProductId)
      );
    });

    if (matchedProduct) {
      return matchedProduct;
    }

    if (item?.Product_ID && typeof item.Product_ID === "object") {
      return item.Product_ID;
    }

    return null;
  };

  // =====================================
  // GET ORDER NUMBER
  // =====================================

  const getordernumber = (item) => {
    return (
      item?.Order_ID?.orderNumber ||
      item?.Order_ID?._id ||
      getid(item?.Order_ID) ||
      "N/A"
    );
  };

  // =====================================
  // FETCH REFUNDS
  // =====================================

  const fetchrefunds = async () => {
    try {
      setloading(true);

      const res = await api.get("/r/api/admin/refunds");

      const records = Array.isArray(res.data.data) ? res.data.data : [];

      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coIlJFRlVORCBSRUNPUkRTOiIsIHJlY29yZHMp__*/;

      setdeta(records);

      if (selected?._id) {
        const updated = records.find((item) => item._id === selected._id);

        if (updated) {
          setselected(updated);
        }
      }

      return records;
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiRmV0Y2ggUmVmdW5kIEVycm9yOiIsIGVycm9yKQ==__*/;

      Swal.fire({
        icon: "error",
        title: "Unable to Load Refunds",
        text:
          error.response?.data?.message ||
          "Something went wrong while fetching refunds.",
      });

      return [];
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    fetchrefunds();
  }, []);

  // =====================================
  // SEARCH + FILTER
  // =====================================

  const filterrefund = useMemo(() => {
    const search = serch.toLowerCase().trim();

    return deta.filter((item) => {
      const product = getrefundproduct(item);

      const values = [
        item?._id,
        item?.Refund_ID,
        item?.Order_ID?.orderNumber,
        item?.Order_ID?._id,
        product?.name,
        product?.productName,
        product?.sku,
        item?.Payment_ID?._id,
        item?.Payment_ID?.Cashfree_Order_ID,
        item?.Cashfree_Refund_ID,
        item?.Refund_Status,
        item?.Refund_Method,
        item?.Rejection_Reason,
      ];

      const searchmatch =
        !search ||
        values.some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(search),
        );

      const statusmatch = status === "All" || item?.Refund_Status === status;

      const methodmatch =
        refundmethod === "All" || item?.Refund_Method === refundmethod;

      return searchmatch && statusmatch && methodmatch;
    });
  }, [deta, serch, status, refundmethod]);

  useEffect(() => {
    setpage(0);
  }, [serch, status, refundmethod, rowperpage]);

  // =====================================
  // PAGINATION
  // =====================================

  const paginatedrefunds = useMemo(() => {
    const start = page * rowperpage;

    return filterrefund.slice(start, start + rowperpage);
  }, [filterrefund, page, rowperpage]);

  // =====================================
  // STATUS COLOR
  // =====================================

  const getstatuscolor = (value) => {
    switch (value) {
      case "Success":
      case "Completed":
      case "Refunded":
        return "success";

      case "Failed":
      case "Rejected":
        return "error";

      case "Pending":
      case "Processing":
      case "Initiated":
        return "warning";

      default:
        return "default";
    }
  };

  const isfinalstatus = (value) =>
    ["Success", "Refunded", "Completed", "Rejected", "Failed"].includes(value);

  // =====================================
  // VIEW DETAILS
  // =====================================

  const handleview = (item) => {
    setselected(item);
    setopendialog(true);
  };

  // =====================================
  // CHECK CASHFREE REFUND STATUS
  // =====================================

  const handlecheckrefund = async (id) => {
    if (!id || actionloading) return;

    try {
      setactionloading(true);

      const res = await api.get(`/r/api/admin/refund/check-status/${id}`);

      const records = await fetchrefunds();

      const updated = records.find((item) => item._id === id);

      if (updated) {
        setselected(updated);
      }

      Swal.fire({
        icon: "success",
        title: "Status Checked",
        text:
          res.data.message || "Cashfree refund status checked successfully.",
      });
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiQ2hlY2sgQ2FzaGZyZWUgU3RhdHVzIEVycm9yOiIsIGVycm9yKQ==__*/;

      Swal.fire({
        icon: "error",
        title: "Status Check Failed",
        text:
          error.response?.data?.message ||
          "Unable to check Cashfree refund status.",
      });
    } finally {
      setactionloading(false);
    }
  };

  // =====================================
  // SUMMARY
  // =====================================

  const totalrefunds = deta.length;

  const pendingrefunds = deta.filter(
    (item) =>
      item?.Refund_Status === "Pending" || item?.Refund_Status === "Initiated",
  ).length;

  const processingrefunds = deta.filter(
    (item) => item?.Refund_Status === "Processing",
  ).length;

  const successfulrefunds = deta.filter((item) =>
    ["Success", "Refunded", "Completed"].includes(item?.Refund_Status),
  ).length;

  const rejectedrefunds = deta.filter(
    (item) => item?.Refund_Status === "Rejected",
  ).length;

  // =====================================
  // PAYMENT DETAILS
  // =====================================

  const payment = selected?.Payment_ID;

  const paymentId =
    payment && typeof payment === "object" ? payment._id : payment;

  const selectedProduct = selected ? getrefundproduct(selected) : null;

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
          backPath="/admin/viewrequestbyadmin"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "user request", path: "/admin/viewrequestbyadmin" },

            {
              label: "refund view",
            },
          ]}
        />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: {
              xs: "flex-start",
              sm: "center",
            },
            mb: 3,
          }}
        >
          <Box>
            <Typography variant="h5" fontWeight={800} color="#111827">
              Refund Management
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Manage refund requests and Cashfree transactions
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchrefunds}
            disabled={loading || actionloading}
            sx={{
              bgcolor: "#4f46e5",
              "&:hover": {
                bgcolor: "#4338ca",
              },
              borderRadius: 2,
              textTransform: "none",
              px: 3,
            }}
          >
            Refresh
          </Button>
        </Stack>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            {
              label: "Total Refunds",
              value: totalrefunds,
              color: "#4f46e5",
            },
            {
              label: "Pending",
              value: pendingrefunds,
              color: "#d97706",
            },
            {
              label: "Processing",
              value: processingrefunds,
              color: "#2563eb",
            },
            {
              label: "Completed",
              value: successfulrefunds,
              color: "#16a34a",
            },
            {
              label: "Rejected",
              value: rejectedrefunds,
              color: "#dc2626",
            },
          ].map((card) => (
            <Grid key={card.label} size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  border: "1px solid #e5e7eb",
                  borderRadius: 3,
                  bgcolor: "#fff",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {card.label}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  sx={{
                    mt: 1,
                    color: card.color,
                  }}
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
                placeholder="Search refund, product, order..."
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
                label="Refund Status"
                value={status}
                onChange={(e) => setstatus(e.target.value)}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Initiated">Initiated</MenuItem>
                <MenuItem value="Processing">Processing</MenuItem>
                <MenuItem value="Success">Success</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Failed">Failed</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Refund Method"
                value={refundmethod}
                onChange={(e) => setrefundmethod(e.target.value)}
              >
                <MenuItem value="All">All Methods</MenuItem>
                <MenuItem value="Original Payment">
                  Original Payment (via Cashfree)
                </MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* REFUND TABLE */}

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
              Refund Transactions
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {filterrefund.length} records found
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
                Loading refunds...
              </Typography>
            </Box>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 1000 }}>
                <TableHead sx={{ bgcolor: "#f8fafc" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Refund ID</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Order</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Product</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Amount</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Method</TableCell>

                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>

                    <TableCell align="center" sx={{ fontWeight: 800 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedrefunds.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Box sx={{ py: 5 }}>
                          <CurrencyRupeeIcon
                            sx={{
                              fontSize: 45,
                              color: "#94a3b8",
                            }}
                          />

                          <Typography fontWeight={700} sx={{ mt: 1 }}>
                            No refunds found
                          </Typography>

                          <Typography variant="body2" color="text.secondary">
                            Try changing your search or filters.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedrefunds.map((item) => {
                      const product = getrefundproduct(item);

                      return (
                        <TableRow key={item._id} hover>
                          <TableCell>
                            <Typography fontWeight={700}>
                              {item?.Refund_ID || item?._id || "N/A"}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={600}>
                              {getordernumber(item)}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={700}>
                              {product?.name || product?.productName || "N/A"}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {product?.sku || ""}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={800}>
                              ₹{item?.Refund_Amount ?? 0}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={item?.Refund_Method || "Original Payment"}
                              color="info"
                              variant="outlined"
                            />
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={item?.Refund_Status || "N/A"}
                              color={getstatuscolor(item?.Refund_Status)}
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
            count={filterrefund.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(event) =>
              setrowperpage(Number(event.target.value))
            }
            rowsPerPageOptions={[5, 10, 25, 50]}
          />
        </Paper>

        {/* REFUND DETAILS DIALOG */}

        <Dialog
          open={opendialog}
          onClose={() => {
            if (!actionloading) {
              setopendialog(false);
            }
          }}
          fullWidth
          maxWidth="md"
        >
          {selected && (
            <>
              <DialogTitle sx={{ fontWeight: 800 }}>Refund Details</DialogTitle>

              <DialogContent dividers>
                <Grid container spacing={3}>
                  {[
                    {
                      label: "Refund ID",
                      value: selected?.Refund_ID || selected?._id || "N/A",
                    },
                    {
                      label: "Order Number",
                      value: getordernumber(selected),
                    },
                    {
                      label: "Product Name",
                      value:
                        selectedProduct?.name ||
                        selectedProduct?.productName ||
                        "N/A",
                    },
                    {
                      label: "Product ID",
                      value:
                        getid(selected?.Return_Request_ID?.Product_ID) || "N/A",
                    },
                    {
                      label: "Product Price",
                      value:
                        selectedProduct?.price != null
                          ? `₹${selectedProduct.price}`
                          : "N/A",
                    },
                    {
                      label: "Product Quantity",
                      value: selectedProduct?.quantity ?? "N/A",
                    },
                    {
                      label: "Product Total",
                      value:
                        selectedProduct?.total != null
                          ? `₹${selectedProduct.total}`
                          : "N/A",
                    },
                    {
                      label: "Refund Amount",
                      value: `₹${selected?.Refund_Amount ?? 0}`,
                    },
                    {
                      label: "Refund Method",
                      value: selected?.Refund_Method || "N/A",
                    },
                    {
                      label: "Cashfree Refund ID",
                      value: selected?.Cashfree_Refund_ID || "N/A",
                    },
                    {
                      label: "Cashfree Refund Status",
                      value: selected?.Cashfree_Refund_Status || "N/A",
                    },
                    {
                      label: "Payment ID",
                      value: paymentId || "N/A",
                    },
                    {
                      label: "Cashfree Order ID",
                      value:
                        typeof payment === "object"
                          ? payment?.Cashfree_Order_ID || "N/A"
                          : "N/A",
                    },
                    {
                      label: "Payment Status",
                      value:
                        typeof payment === "object"
                          ? payment?.Payment_Status || "N/A"
                          : "N/A",
                    },
                    {
                      label: "Payment Method",
                      value:
                        typeof payment === "object"
                          ? payment?.Payment_Method || "N/A"
                          : "N/A",
                    },
                    {
                      label: "Payment Amount",
                      value:
                        typeof payment === "object" &&
                        payment?.Grand_Total != null
                          ? `₹${payment.Grand_Total}`
                          : "N/A",
                    },
                    {
                      label: "Refund Date",
                      value: selected?.Refund_Date
                        ? new Date(selected.Refund_Date).toLocaleString()
                        : "N/A",
                    },
                  ].map((field) => (
                    <Grid key={field.label} size={{ xs: 12, sm: 6 }}>
                      <Typography variant="caption" color="text.secondary">
                        {field.label}
                      </Typography>

                      <Typography
                        fontWeight={700}
                        sx={{
                          overflowWrap: "anywhere",
                        }}
                      >
                        {field.value}
                      </Typography>
                    </Grid>
                  ))}

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Refund Status
                    </Typography>

                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={selected?.Refund_Status || "N/A"}
                        color={getstatuscolor(selected?.Refund_Status)}
                      />
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Admin Notes
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Admin_Notes || "N/A"}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Rejection Reason
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Rejection_Reason || "No rejection reason"}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Status Reason
                    </Typography>

                    <Typography fontWeight={600}>
                      {selected?.Status_Reason || "N/A"}
                    </Typography>
                  </Grid>
                </Grid>
              </DialogContent>

              {/* ONLY CLOSE + CHECK CASHFREE STATUS */}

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

                {selected?.Cashfree_Refund_ID &&
                  !isfinalstatus(selected?.Refund_Status) && (
                    <Button
                      variant="contained"
                      startIcon={<RefreshIcon />}
                      disabled={actionloading}
                      onClick={() => handlecheckrefund(selected._id)}
                    >
                      Check Cashfree Status
                    </Button>
                  )}

                {selected?.Cashfree_Refund_ID &&
                  isfinalstatus(selected?.Refund_Status) && (
                    <Chip
                      color={getstatuscolor(selected?.Refund_Status)}
                      label={`Refund ${selected?.Refund_Status}`}
                    />
                  )}
              </DialogActions>

              {actionloading && (
                <Box
                  sx={{
                    pb: 2,
                    textAlign: "center",
                  }}
                >
                  <CircularProgress size={24} />
                </Box>
              )}
            </>
          )}
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
