
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import AdminDrawer from "../Admin/AdminDrawer";
import api from "../axiosInstance";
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

import PageHeader from "../ReuseComponent/PageHeader";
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
  const { t, i18n } = useTranslation();

  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const navigate = useNavigate();

  const locale = i18n.language?.startsWith("hi")
    ? "hi-IN"
    : i18n.language?.startsWith("gu")
      ? "gu-IN"
      : "en-IN";

  const formatDate = (date) => {
    return date ? new Date(date).toLocaleDateString(locale) : "-";
  };

  const getStatusLabel = (status) => {
    const statusMap = {
      Draft: t("draft"),
      Ordered: t("purchaseStatusOrdered"),
      "Partially Received": t("purchaseStatusPartiallyReceived"),
      Received: t("purchaseStatusReceived"),
      Cancelled: t("purchaseStatusCancelled"),
    };

    return statusMap[status] || status || t("unknown");
  };

  // Fetch Purchase Orders
  const ViewPurchaseOrder = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get(`/purchase/viewpurchaseorder`);
      setdeta(res.data.data || []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ViewPurchaseOrder();
  }, [ViewPurchaseOrder]);

  useEffect(() => {
    setPage(0);
  }, [search, filterStatus]);

  // Calculate Summary
  const totalOrders = deta.length;
  const draftOrders = deta.filter((item) => item.Status === "Draft").length;
  const orderedOrders = deta.filter((item) => item.Status === "Ordered").length;
  const partialOrders = deta.filter(
    (item) => item.Status === "Partially Received",
  ).length;
  const receivedOrders = deta.filter(
    (item) => item.Status === "Received",
  ).length;

  // Search and Filter
  const filteredOrders = useMemo(() => {
    return deta.filter((item) => {
      const searchValue = search.toLowerCase();

      const matchSearch =
        item.PO_Number?.toLowerCase().includes(searchValue) ||
        item.Wholesaler_ID?.Wholesaler_Name?.toLowerCase().includes(
          searchValue,
        ) ||
        item.Wholesaler_ID?.Company_Name?.toLowerCase().includes(searchValue);

      const matchStatus =
        filterStatus === "All" || item.Status === filterStatus;

      return matchSearch && matchStatus;
    });
  }, [deta, search, filterStatus]);

  // Pagination Data
  const paginatedOrders = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return filteredOrders.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredOrders, page, rowsPerPage]);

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
        0,
      ) || 0
    );
  };

  const getReceivedQuantity = (order) => {
    return (
      order.Products?.reduce(
        (sum, item) => sum + Number(item.Received_Quantity || 0),
        0,
      ) || 0
    );
  };

  // View Details
  const handleView = (order) => {
    setSelectedOrder(order);
    setOpenDialog(true);
  };

  // Summary Cards
  const summaryCards = [
    {
      title: t("totalOrders"),
      count: totalOrders,
      subtitle: t("purchaseAllOrders"),
      icon: <ShoppingCartOutlinedIcon />,
      color: "#6554e8",
      bg: "#f0edff",
    },
    {
      title: t("draft"),
      count: draftOrders,
      subtitle: t("purchasePendingConfirmation"),
      icon: <DescriptionOutlinedIcon />,
      color: "#757575",
      bg: "#f3f3f3",
    },
    {
      title: t("purchaseStatusOrdered"),
      count: orderedOrders,
      subtitle: t("purchaseOrdersPlaced"),
      icon: <LocalShippingOutlinedIcon />,
      color: "#2196f3",
      bg: "#eaf4ff",
    },
    {
      title: t("purchaseStatusPartiallyReceived"),
      count: partialOrders,
      subtitle: t("purchaseAwaitingStock"),
      icon: <Inventory2OutlinedIcon />,
      color: "#ed8b00",
      bg: "#fff5e8",
    },
    {
      title: t("purchaseStatusReceived"),
      count: receivedOrders,
      subtitle: t("purchaseCompletedOrders"),
      icon: <CheckCircleOutlineIcon />,
      color: "#20a464",
      bg: "#eaf7ef",
    },
  ];

  // Cancel Purchase Order
  const handleCancel = async (id) => {
    const result = await Swal.fire({
      title: t("purchaseCancelConfirmTitle"),
      text: t("purchaseCancelConfirmMessage"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("purchaseYesCancel"),
      cancelButtonText: t("goBack"),
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await api.put(
        `/purchase/cancelpurchaseorder/${id}`,
        { Status: "Cancelled" },
      );

      await Swal.fire({
        title: t("purchaseCancelledTitle"),
        text: res.data.message || t("purchaseCancelledSuccess"),
        icon: "success",
        confirmButtonColor: "#6554e8",
      });

      setOpenDialog(false);
      setSelectedOrder(null);

      await ViewPurchaseOrder();
    } catch (error) {
      Swal.fire({
        title: t("purchaseCancellationFailed"),
        text:
          error.response?.data?.message ||
          t("purchaseUnableToCancel"),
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
        <PageHeader
          title={t("purchaseOrdersPageTitle")}
          subtitle={t("purchaseOrdersPageSubtitle")}
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("purchaseOrder"),
              path: "/admin/viewpurchaseorder",
            },
          ]}
        />

        <Box sx={{ mb: 4 }}>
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
              {t("purchaseViewAllPayments")}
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
              {t("purchaseViewSupplierPayments")}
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
              {t("purchaseReceiveStock")}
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
              {t("purchaseAddPurchaseOrder")}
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
              {t("refresh")}
            </Button>
          </Box>
        </Box>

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
              <Typography fontWeight={800} fontSize={20} color="#191944">
                {t("purchaseAllPurchaseOrders")}
              </Typography>

              <Typography color="text.secondary" fontSize={13} sx={{ mt: 0.5 }}>
                {t("purchaseOrdersFound", { count: filteredOrders.length })}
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
                placeholder={t("purchaseSearchPlaceholder")}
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
                label={t("purchaseFilterStatus")}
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
                <MenuItem value="All">{t("allStatus")}</MenuItem>
                <MenuItem value="Draft">{t("draft")}</MenuItem>
                <MenuItem value="Ordered">{t("purchaseStatusOrdered")}</MenuItem>
                <MenuItem value="Partially Received">
                  {t("purchaseStatusPartiallyReceived")}
                </MenuItem>
                <MenuItem value="Received">
                  {t("purchaseStatusReceived")}
                </MenuItem>
                <MenuItem value="Cancelled">
                  {t("purchaseStatusCancelled")}
                </MenuItem>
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
                    t("purchasePONumber"),
                    t("supplier"),
                    t("orderDate"),
                    t("expectedDeliveryDate"),
                    t("purchaseProducts"),
                    t("purchaseOrderedQty"),
                    t("purchaseReceivedQty"),
                    t("purchasePendingQty"),
                    t("status"),
                    t("action"),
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
                    <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                      <CircularProgress />
                      <Typography color="text.secondary" sx={{ mt: 2 }}>
                        {t("purchaseLoadingOrders")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                      <ReceiptLongOutlinedIcon
                        sx={{ fontSize: 45, color: "#bdbdbd" }}
                      />
                      <Typography fontWeight={600} sx={{ mt: 1 }}>
                        {t("purchaseNoOrdersFound")}
                      </Typography>
                      <Typography color="text.secondary" fontSize={13}>
                        {t("purchaseChangeSearchOrFilter")}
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
                          sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                        >
                          {item.PO_Number}
                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={600}>
                            {item.Wholesaler_ID?.Wholesaler_Name || "-"}
                          </Typography>
                          <Typography color="text.secondary" fontSize={12}>
                            {item.Wholesaler_ID?.Company_Name || ""}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(item.Order_Date)}
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(item.Expected_Delivery_Date)}
                        </TableCell>

                        <TableCell>{item.Products?.length || 0}</TableCell>
                        <TableCell>{ordered}</TableCell>
                        <TableCell>{received}</TableCell>

                        <TableCell>
                          <Typography
                            fontWeight={700}
                            color={pending > 0 ? "warning.main" : "success.main"}
                          >
                            {pending}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={getStatusLabel(item.Status)}
                            color={statusColors[item.Status] || "default"}
                            size="small"
                            sx={{ fontWeight: 700, borderRadius: 1.5 }}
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
                              {t("view")}
                            </Button>

                            {["Ordered", "Draft"].includes(item.Status) && (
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
                                    `/admin/editpurchaseorder/${item._id}`,
                                  )
                                }
                              >
                                {t("edit")}
                              </Button>
                            )}

                            {item.Status === "Ordered" && (
                              <Button
                                variant="outlined"
                                color="error"
                                size="small"
                                startIcon={<CancelOutlinedIcon />}
                                onClick={() => handleCancel(item._id)}
                                sx={{
                                  textTransform: "none",
                                  borderRadius: 2,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {t("cancel")}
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

          <TablePagination
            component="div"
            count={filteredOrders.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage={t("rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", { from, to, count })
            }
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
            {t("purchaseOrderDetails")}
          </DialogTitle>

          <Divider />

          {selectedOrder && (
            <DialogContent sx={{ p: 3 }}>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("purchasePONumber")}
                  </Typography>
                  <Typography fontWeight={700}>
                    {selectedOrder.PO_Number}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("status")}
                  </Typography>
                  <Chip
                    label={getStatusLabel(selectedOrder.Status)}
                    color={statusColors[selectedOrder.Status] || "default"}
                    size="small"
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("orderDate")}
                  </Typography>
                  <Typography fontWeight={600}>
                    {formatDate(selectedOrder.Order_Date)}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("expectedDeliveryDate")}
                  </Typography>
                  <Typography fontWeight={600}>
                    {formatDate(selectedOrder.Expected_Delivery_Date)}
                  </Typography>
                </Grid>

                <Grid size={12}>
                  <Divider />
                  <Typography fontWeight={700} sx={{ mt: 1 }}>
                    {t("purchaseSupplierInformation")}
                  </Typography>

                  <Typography sx={{ mt: 1 }}>
                    {selectedOrder.Wholesaler_ID?.Wholesaler_Name || "-"}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {selectedOrder.Wholesaler_ID?.Company_Name || "-"}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("mobileNumber")}:{" "}
                    {selectedOrder.Wholesaler_ID?.Mobile_number || "-"}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("email")}: {selectedOrder.Wholesaler_ID?.Email || "-"}
                  </Typography>
                  <Typography color="text.secondary" fontSize={13}>
                    {t("address")}: {selectedOrder.Wholesaler_ID?.Address || "-"}
                  </Typography>
                </Grid>

                <Grid size={12}>
                  <Divider />
                  <Typography fontWeight={700} sx={{ mt: 1, mb: 2 }}>
                    {t("purchaseProductDetails")}
                  </Typography>

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: "#eeecff" }}>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {t("productName")}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {t("purchaseOrdered")}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {t("purchaseReceived")}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>
                            {t("purchasePending")}
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {selectedOrder.Products?.map((product) => (
                          <TableRow key={product._id}>
                            <TableCell>{product.Product_Name}</TableCell>
                            <TableCell>{product.Quantity}</TableCell>
                            <TableCell>
                              {product.Received_Quantity || 0}
                            </TableCell>
                            <TableCell>
                              {Number(product.Quantity) -
                                Number(product.Received_Quantity || 0)}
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
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {t("close")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
