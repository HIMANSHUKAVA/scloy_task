
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";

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
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";

import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AddShoppingCartOutlinedIcon from "@mui/icons-material/AddShoppingCartOutlined";

import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const statusColors = {
  Draft: "default",
  Ordered: "info",
  "Partially Received": "warning",
  Received: "success",
  Cancelled: "error",
};

const PAGE_ROUTES = {
  allPayment: "/admin/viewallpaymentbyadmin",
  supplierPayment: "/admin/viewsellarpayment",
  receiveStock: "/admin/recivestock",
  addPurchaseOrder: "/admin/addpurchaseorder",
};

export default function Viewpurchase() {
  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  // Pagination State
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const api_url = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  // Fetch Purchase Orders
  const ViewPurchaseOrder = useCallback(async () => {
    setLoading(true);

    try {
      const res = await axios.get(
        `${api_url}/purchase/viewpurchaseorder`,
        {
          withCredentials: true,
        }
      );

      setdeta(res.data.data || []);
    } catch (er) {
      console.error("Error fetching purchase orders:", er);
    } finally {
      setLoading(false);
    }
  }, [api_url]);

  useEffect(() => {
    ViewPurchaseOrder();
  }, [ViewPurchaseOrder]);

  // Reset pagination when search or filter changes
  useEffect(() => {
    setPage(0);
  }, [search, filterStatus]);

  // Calculate Summary
  const totalOrders = deta.length;

  const draftOrders = deta.filter(
    (item) => item.Status === "Draft"
  ).length;

  const orderedOrders = deta.filter(
    (item) => item.Status === "Ordered"
  ).length;

  const partialOrders = deta.filter(
    (item) => item.Status === "Partially Received"
  ).length;

  const receivedOrders = deta.filter(
    (item) => item.Status === "Received"
  ).length;

  // Search and Filter
  const filteredOrders = useMemo(() => {
    return deta.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchSearch =
        item.PO_Number?.toLowerCase().includes(searchValue) ||
        item.Wholesaler_ID?.Wholesaler_Name?.toLowerCase().includes(
          searchValue
        ) ||
        item.Wholesaler_ID?.Company_Name?.toLowerCase().includes(
          searchValue
        );

      const matchStatus =
        filterStatus === "All" || item.Status === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [deta, search, filterStatus]);

  // Pagination Data
  const paginatedOrders = useMemo(() => {
    const startIndex = page * rowsPerPage;

    return filteredOrders.slice(
      startIndex,
      startIndex + rowsPerPage
    );
  }, [filteredOrders, page, rowsPerPage]);

  // Pagination Handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Quantity Calculation
  const getOrderQuantity = (order) => {
    return (
      order.Products?.reduce(
        (sum, item) => sum + Number(item.Quantity || 0),
        0
      ) || 0
    );
  };

  const getReceivedQuantity = (order) => {
    return (
      order.Products?.reduce(
        (sum, item) =>
          sum + Number(item.Received_Quantity || 0),
        0
      ) || 0
    );
  };

  // View Details
  const handleView = (order) => {
    setSelectedOrder(order);
    setOpenDialog(true);
  };

  // Date Format
  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-IN")
      : "-";
  };

  // Summary Cards
  const summaryCards = [
    {
      title: "Total Orders",
      count: totalOrders,
      subtitle: "All purchase orders",
      icon: <ShoppingCartOutlinedIcon />,
      color: "#6554e8",
      bg: "#f0edff",
    },
    {
      title: "Draft",
      count: draftOrders,
      subtitle: "Pending confirmation",
      icon: <DescriptionOutlinedIcon />,
      color: "#757575",
      bg: "#f3f3f3",
    },
    {
      title: "Ordered",
      count: orderedOrders,
      subtitle: "Orders placed",
      icon: <LocalShippingOutlinedIcon />,
      color: "#2196f3",
      bg: "#eaf4ff",
    },
    {
      title: "Partially Received",
      count: partialOrders,
      subtitle: "Awaiting stock",
      icon: <Inventory2OutlinedIcon />,
      color: "#ed8b00",
      bg: "#fff5e8",
    },
    {
      title: "Received",
      count: receivedOrders,
      subtitle: "Completed orders",
      icon: <CheckCircleOutlineIcon />,
      color: "#20a464",
      bg: "#eaf7ef",
    },
  ];

  // Cancel Purchase Order
  const handleCancel = async (id) => {
    const result = await Swal.fire({
      title: "Cancel Purchase Order?",
      text: "Are you sure you want to cancel this purchase order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Cancel",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await axios.put(
        `${api_url}/purchase/cancelpurchaseorder/${id}`,
        { Status: "Cancelled" },
        { withCredentials: true }
      );

      await Swal.fire({
        title: "Cancelled!",
        text:
          res.data.message ||
          "Purchase Order cancelled successfully.",
        icon: "success",
        confirmButtonColor: "#6554e8",
      });

      setOpenDialog(false);
      setSelectedOrder(null);

      await ViewPurchaseOrder();
    } catch (error) {
      Swal.fire({
        title: "Cancellation Failed!",
        text:
          error.response?.data?.message ||
          "Unable to cancel this purchase order.",
        icon: "error",
        confirmButtonColor: "#6554e8",
      });
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f7f7fc",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{
              width: 58,
              height: 58,
              bgcolor: "#eeeaff",
              color: "#6554e8",
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 2,
            }}
          >
            <ReceiptLongOutlinedIcon sx={{ fontSize: 32 }} />
          </Box>

          <Typography
            variant="h4"
            fontWeight={800}
            color="#191944"
            sx={{ mb: 0.7 }}
          >
            Purchase Orders
          </Typography>

          <Typography color="text.secondary">
            Manage and monitor all your purchase orders
          </Typography>

          {/* Navigation Buttons */}
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
              mt: 2.5,
            }}
          >
            <Button
              variant="contained"
              startIcon={<PaymentsOutlinedIcon />}
              onClick={() => navigate(PAGE_ROUTES.allPayment)}
              sx={{
                bgcolor: "#6554e8",
                "&:hover": { bgcolor: "#5141c9" },
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                py: 1,
                fontWeight: 600,
              }}
            >
              View All Payment
            </Button>

            <Button
              variant="contained"
              color="secondary"
              startIcon={<PaymentsOutlinedIcon />}
              onClick={() => navigate(PAGE_ROUTES.supplierPayment)}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                py: 1,
                fontWeight: 600,
              }}
            >
              View Payment By Supplier
            </Button>

            <Button
              variant="contained"
              color="success"
              startIcon={<Inventory2OutlinedIcon />}
              onClick={() => navigate(PAGE_ROUTES.receiveStock)}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                py: 1,
                fontWeight: 600,
              }}
            >
              Receive Stock
            </Button>

            <Button
              variant="contained"
              color="primary"
              startIcon={<AddShoppingCartOutlinedIcon />}
              onClick={() => navigate(PAGE_ROUTES.addPurchaseOrder)}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                py: 1,
                fontWeight: 600,
              }}
            >
              Add Purchase Order
            </Button>

            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={ViewPurchaseOrder}
              disabled={loading}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 2.5,
                py: 1,
              }}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {summaryCards.map((card) => (
            <Grid
              key={card.title}
              size={{ xs: 12, sm: 6, md: 4, lg: 2 }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  mt: 1,
                  minHeight: 185,
                  border: "1px solid #e9e9f2",
                  borderRadius: 3,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "0.2s",
                  "&:hover": {
                    transform: "translateY(-3px)",
                    boxShadow: "0 5px 18px rgba(0,0,0,0.06)",
                  },
                }}
              >
                <Box>
                  <Typography
                    color="text.secondary"
                    fontWeight={600}
                    fontSize={14}
                  >
                    {card.title}
                  </Typography>

                  <Typography
                    variant="h3"
                    fontWeight={700}
                    color="#202044"
                    sx={{ mt: 1 }}
                  >
                    {card.count}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={12}
                    sx={{ mt: 0.5 }}
                  >
                    {card.subtitle}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 2,
                    bgcolor: card.bg,
                    color: card.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mt: 2,
                  }}
                >
                  {card.icon}
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Purchase Order Table Section */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e9e9f2",
            borderRadius: 3,
            overflow: "hidden",
            mt: 6,
          }}
        >
          {/* Table Header */}
          <Box
            sx={{
              p: { xs: 2, md: 3 },
              display: "flex",
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "center" },
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                fontWeight={800}
                fontSize={20}
                color="#191944"
              >
                All Purchase Orders
              </Typography>

              <Typography
                color="text.secondary"
                fontSize={13}
                sx={{ mt: 0.5 }}
              >
                {filteredOrders.length} orders found
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                width: { xs: "100%", md: "auto" },
              }}
            >
              <TextField
                size="small"
                placeholder="Search PO or Supplier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{
                  minWidth: { xs: "100%", sm: 280 },
                  bgcolor: "#fff",
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                select
                size="small"
                label="Filter Status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{
                  minWidth: 190,
                  bgcolor: "#fff",
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              >
                <MenuItem value="All">All Status</MenuItem>
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Ordered">Ordered</MenuItem>
                <MenuItem value="Partially Received">
                  Partially Received
                </MenuItem>
                <MenuItem value="Received">Received</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </Box>
          </Box>

          <Divider />

          {/* Table */}
          <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
            <Table sx={{ minWidth: 1150 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#eeecff" }}>
                  {[
                    "PO Number",
                    "Supplier",
                    "Order Date",
                    "Expected Delivery",
                    "Products",
                    "Ordered Qty",
                    "Received Qty",
                    "Pending Qty",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontWeight: 800,
                        color: "#292451",
                        py: 2,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      <CircularProgress />

                      <Typography
                        color="text.secondary"
                        sx={{ mt: 2 }}
                      >
                        Loading purchase orders...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      <ReceiptLongOutlinedIcon
                        sx={{
                          fontSize: 45,
                          color: "#bdbdbd",
                        }}
                      />

                      <Typography fontWeight={600} sx={{ mt: 1 }}>
                        No Purchase Orders Found
                      </Typography>

                      <Typography
                        color="text.secondary"
                        fontSize={13}
                      >
                        Try changing your search or status filter
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedOrders.map((item) => {
                    const ordered = getOrderQuantity(item);
                    const received = getReceivedQuantity(item);
                    const pending = ordered - received;

                    return (
                      <TableRow
                        key={item._id}
                        hover
                        sx={{
                          "& td": {
                            py: 2.2,
                            borderBottom: "1px solid #eeeeF4",
                          },
                        }}
                      >
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.PO_Number}
                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={600}>
                            {item.Wholesaler_ID?.Wholesaler_Name || "-"}
                          </Typography>

                          <Typography
                            color="text.secondary"
                            fontSize={12}
                          >
                            {item.Wholesaler_ID?.Company_Name || ""}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(item.Order_Date)}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(item.Expected_Delivery_Date)}
                        </TableCell>

                        <TableCell>
                          {item.Products?.length || 0}
                        </TableCell>

                        <TableCell>{ordered}</TableCell>

                        <TableCell>{received}</TableCell>

                        <TableCell>
                          <Typography
                            fontWeight={700}
                            color={
                              pending > 0
                                ? "warning.main"
                                : "success.main"
                            }
                          >
                            {pending}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={item.Status}
                            color={
                              statusColors[item.Status] || "default"
                            }
                            size="small"
                            sx={{
                              fontWeight: 700,
                              borderRadius: 1.5,
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              flexWrap: "wrap",
                            }}
                          >
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<VisibilityOutlinedIcon />}
                              onClick={() => handleView(item)}
                              sx={{
                                textTransform: "none",
                                borderRadius: 2,
                                whiteSpace: "nowrap",
                              }}
                            >
                              View
                            </Button>

                            {["Ordered", "Draft"].includes(
                              item.Status
                            ) && (
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<CreateOutlinedIcon />}
                                sx={{
                                  textTransform: "none",
                                  borderRadius: 2,
                                  whiteSpace: "nowrap",
                                }}
                                onClick={() =>
                                  navigate(
                                    `/admin/editpurchaseorder/${item._id}`
                                  )
                                }
                              >
                                Edit
                              </Button>
                            )}

                            {item.Status === "Ordered" && (
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                startIcon={<CancelOutlinedIcon />}
                                onClick={() =>
                                  handleCancel(item._id)
                                }
                                sx={{
                                  textTransform: "none",
                                  borderRadius: 2,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Cancel
                              </Button>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            component="div"
            count={filteredOrders.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{
              borderTop: "1px solid #eeeeF4",
              ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
                {
                  fontWeight: 600,
                  color: "#64748b",
                },
            }}
          />
        </Paper>

        {/* Purchase Order Details Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle sx={{ fontWeight: 800 }}>
            Purchase Order Details
          </DialogTitle>

          <Divider />

          {selectedOrder && (
            <DialogContent sx={{ p: 3 }}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    PO Number
                  </Typography>

                  <Typography fontWeight={700}>
                    {selectedOrder.PO_Number}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    Status
                  </Typography>

                  <Chip
                    label={selectedOrder.Status}
                    color={
                      statusColors[selectedOrder.Status] || "default"
                    }
                    size="small"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    Order Date
                  </Typography>

                  <Typography fontWeight={600}>
                    {formatDate(selectedOrder.Order_Date)}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    Expected Delivery
                  </Typography>

                  <Typography fontWeight={600}>
                    {formatDate(selectedOrder.Expected_Delivery_Date)}
                  </Typography>
                </Grid>

                <Grid size={12}>
                  <Divider />

                  <Typography fontWeight={700} sx={{ mt: 1 }}>
                    Supplier Information
                  </Typography>

                  <Typography sx={{ mt: 1 }}>
                    {selectedOrder.Wholesaler_ID?.Wholesaler_Name || "-"}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    {selectedOrder.Wholesaler_ID?.Company_Name || "-"}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    Mobile:{" "}
                    {selectedOrder.Wholesaler_ID?.Mobile_number || "-"}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    Email:{" "}
                    {selectedOrder.Wholesaler_ID?.Email || "-"}
                  </Typography>

                  <Typography
                    color="text.secondary"
                    fontSize={13}
                  >
                    Address:{" "}
                    {selectedOrder.Wholesaler_ID?.Address || "-"}
                  </Typography>
                </Grid>

                <Grid size={12}>
                  <Divider />

                  <Typography
                    fontWeight={700}
                    sx={{ mt: 1, mb: 2 }}
                  >
                    Product Details
                  </Typography>

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: "#eeecff" }}>
                          <TableCell sx={{ fontWeight: 700 }}>
                            Product
                          </TableCell>

                          <TableCell sx={{ fontWeight: 700 }}>
                            Ordered
                          </TableCell>

                          <TableCell sx={{ fontWeight: 700 }}>
                            Received
                          </TableCell>

                          <TableCell sx={{ fontWeight: 700 }}>
                            Pending
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {selectedOrder.Products?.map((product) => (
                          <TableRow key={product._id}>
                            <TableCell>
                              {product.Product_Name}
                            </TableCell>

                            <TableCell>
                              {product.Quantity}
                            </TableCell>

                            <TableCell>
                              {product.Received_Quantity || 0}
                            </TableCell>

                            <TableCell>
                              {Number(product.Quantity) -
                                Number(
                                  product.Received_Quantity || 0
                                )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </DialogContent>
          )}

          <DialogActions sx={{ p: 2.5 }}>
            <Button
              variant="contained"
              onClick={() => setOpenDialog(false)}
              sx={{
                textTransform: "none",
                borderRadius: 2,
              }}
            >
              Close
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
