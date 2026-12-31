import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";

import api from "../axiosInstance";
import AdminDrawer from "./AdminDrawer";
import FileCopyOutlinedIcon from "@mui/icons-material/FileCopyOutlined";
import Swal from "sweetalert2";
import { io } from "socket.io-client";
import { useNavigate } from "react-router-dom";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";
import TablePagination from "@mui/material/TablePagination";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";

import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import CancelPresentationRoundedIcon from "@mui/icons-material/CancelPresentationRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import PageHeader from "../ReuseComponent/PageHeader";

export default function ViewOrder() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  const locale =
    i18n.language === "hi"
      ? "hi-IN"
      : i18n.language === "gu"
        ? "gu-IN"
        : "en-IN";

  const formatNumber = (value) =>
    Number(value || 0).toLocaleString(locale);

  const formatDate = (value) =>
    value
      ? new Date(value).toLocaleDateString(locale)
      : t("viewOrderNotAvailable");

  const translateStatus = (value) => {
    const statusKeys = {
      Pending: "pending",
      Confirmed: "confirmed",
      Shipped: "shipped",
      "Out for Delivery": "outForDelivery",
      Delivered: "delivered",
      Cancelled: "cancelled",
      Requested: "requested",
      Approved: "approved",
      Rejected: "rejected",
    };

    return statusKeys[value] ? t(statusKeys[value]) : value;
  };

  // --------------------------------
  // STATES
  // --------------------------------

  const [deta, setdeta] = useState([]);
  const [loading, setloading] = useState(true);
  const [downloadingId, setdownloadingId] = useState(null);

  const [status, setstatus] = useState({});
  const [cancelstatus, setcancelstatus] = useState({});

  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  const [search, setsearch] = useState("");
  const [orderfilter, setorderfilter] = useState("All");
  const [cancelfilter, setcancelfilter] = useState("All");

  // --------------------------------
  // FETCH ORDERS
  // --------------------------------

  const FetchOrders = useCallback(async () => {
    setloading(true);

    try {
      const res = await api.get(`/order/admin/fetchorderbyadmin`);
      setdeta(res.data.deta || []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setloading(false);
    }
  }, []);

  // --------------------------------
  // SOCKET CONNECTION
  // --------------------------------

  useEffect(() => {
    FetchOrders();

    const socket = io(api_url, {
      withCredentials: true,
    });

    const handleStockUpdate = () => {
      FetchOrders();
    };

    socket.on("stockupdated", handleStockUpdate);

    return () => {
      socket.off("stockupdated", handleStockUpdate);
      socket.disconnect();
    };
  }, [FetchOrders, api_url]);

  // --------------------------------
  // ORDER STATISTICS
  // --------------------------------

  const totalOrders = deta.length;

  const pendingOrders = deta.filter(
    (item) => item.orderStatus === "Pending",
  ).length;

  const deliveredOrders = deta.filter(
    (item) => item.orderStatus === "Delivered",
  ).length;

  const cancellationRequests = deta.filter((item) =>
    ["Requested", "Pending"].includes(item.cancellation?.status),
  ).length;

  // --------------------------------
  // SEARCH AND FILTER
  // --------------------------------

  const filteredOrders = useMemo(() => {
    return deta.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const searchMatch =
        !searchText ||
        item.orderNumber?.toLowerCase().includes(searchText) ||
        item.userId?.toString().toLowerCase().includes(searchText) ||
        item.orderStatus?.toLowerCase().includes(searchText) ||
        item.cancellation?.status?.toLowerCase().includes(searchText) ||
        item.cancellation?.reason?.toLowerCase().includes(searchText) ||
        item.grandTotal?.toString().includes(searchText) ||
        item.subtotal?.toString().includes(searchText) ||
        item.products?.some(
          (product) =>
            product.name?.toLowerCase().includes(searchText) ||
            product.productId?.toString().toLowerCase().includes(searchText) ||
            product.price?.toString().includes(searchText) ||
            product.quantity?.toString().includes(searchText),
        );

      const orderMatch =
        orderfilter === "All" || item.orderStatus === orderfilter;

      const cancelMatch =
        cancelfilter === "All" ||
        (cancelfilter === "No Request" && !item.cancellation?.status) ||
        item.cancellation?.status === cancelfilter;

      return searchMatch && orderMatch && cancelMatch;
    });
  }, [deta, search, orderfilter, cancelfilter]);

  // --------------------------------
  // PAGINATION
  // --------------------------------

  const handlePageChange = (event, newPage) => {
    setpage(newPage);
  };

  const handleRowsChange = (event) => {
    setrowperpage(parseInt(event.target.value, 10));
    setpage(0);
  };

  // --------------------------------
  // UPDATE ORDER STATUS
  // --------------------------------

  const handlstatusupdate = (orderId, newStatus) => {
    setstatus((prev) => ({
      ...prev,
      [orderId]: newStatus,
    }));
  };

  const handlupdate = async (id, selectedStatus) => {
    const currentOrder = deta.find((item) => item._id === id);

    if (!currentOrder || currentOrder.orderStatus === selectedStatus) {
      setstatus((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
      return;
    }

    const confirmation = await Swal.fire({
      title: t("viewOrderUpdateStatusQuestion"),
      text: t("viewOrderChangeStatusConfirmation", {
        status: translateStatus(selectedStatus),
      }),
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      confirmButtonText: t("viewOrderYesUpdate"),
      cancelButtonText: t("cancel"),
    });

    if (!confirmation.isConfirmed) return;

    try {
      const res = await api.put(`/order/admin/orderstatus/${id}`, {
        status: selectedStatus,
      });

      setdeta((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...res.data.deta } : item,
        ),
      );

      setstatus((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      Swal.fire({
        icon: "success",
        title: t("viewOrderStatusUpdated"),
        text: res.data.message,
        confirmButtonColor: "#4f46e5",
      });
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("viewOrderUpdateFailed"),
        text: er.response?.data?.message || er.message,
      });
    }
  };

  // --------------------------------
  // CANCELLATION APPROVE / REJECT
  // --------------------------------

  const handlcancelselect = (orderId, newStatus) => {
    setcancelstatus((prev) => ({
      ...prev,
      [orderId]: newStatus,
    }));
  };

  const handlcancelstatus = async (id, selectedStatus) => {
    if (!["Approved", "Rejected"].includes(selectedStatus)) {
      return;
    }

    const isApproved = selectedStatus === "Approved";

    const confirmation = await Swal.fire({
      icon: "warning",
      title: isApproved
        ? t("viewOrderApproveCancellationQuestion")
        : t("viewOrderRejectCancellationQuestion"),
      text: isApproved
        ? t("viewOrderApproveCancellationConfirmation")
        : t("viewOrderRejectCancellationConfirmation"),
      showCancelButton: true,
      confirmButtonColor: isApproved ? "#059669" : "#dc2626",
      confirmButtonText: isApproved
        ? t("viewOrderYesApprove")
        : t("viewOrderYesReject"),
      cancelButtonText: t("cancel"),
    });

    if (!confirmation.isConfirmed) return;

    try {
      const endpoint = isApproved ? "approvedrequest" : "rejectrequest";

      const res = await api.put(`/order/admin/${endpoint}/${id}`, {
        status: selectedStatus,
      });

      setdeta((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, ...res.data.deta } : item,
        ),
      );

      setcancelstatus((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });

      Swal.fire({
        icon: "success",
        title: isApproved
          ? t("viewOrderCancellationApproved")
          : t("viewOrderCancellationRejected"),
        text: res.data.message,
        confirmButtonColor: "#4f46e5",
      });
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("viewOrderRequestFailed"),
        text: er.response?.data?.message || er.message,
      });
    }
  };

  // --------------------------------
  // STATUS COLORS
  // --------------------------------

  const getOrderColor = (value) => {
    const colors = {
      Pending: { bg: "#fef3c7", color: "#b45309" },
      Confirmed: { bg: "#e0e7ff", color: "#4338ca" },
      Shipped: { bg: "#dbeafe", color: "#1d4ed8" },
      "Out for Delivery": { bg: "#f3e8ff", color: "#7e22ce" },
      Delivered: { bg: "#dcfce7", color: "#15803d" },
      Cancelled: { bg: "#fee2e2", color: "#dc2626" },
    };

    return (
      colors[value] || {
        bg: "#f1f5f9",
        color: "#475569",
      }
    );
  };

  const getCancelColor = (value) => {
    const colors = {
      Requested: { bg: "#fef3c7", color: "#b45309" },
      Pending: { bg: "#fef3c7", color: "#b45309" },
      Approved: { bg: "#dcfce7", color: "#15803d" },
      Rejected: { bg: "#fee2e2", color: "#dc2626" },
    };

    return (
      colors[value] || {
        bg: "#f1f5f9",
        color: "#64748b",
      }
    );
  };

  // --------------------------------
  // STAT CARD
  // --------------------------------

  const StatCard = ({ title, value, subtitle, icon, color, background }) => (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        border: "1px solid #e5e7eb",
        borderRadius: 3,
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 10px 25px rgba(15,23,42,0.07)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography fontSize={13} color="#64748b" fontWeight={600}>
              {title}
            </Typography>

            <Typography
              fontSize={29}
              fontWeight={800}
              color="#111827"
              sx={{ mt: 1 }}
            >
              {value}
            </Typography>

            <Typography fontSize={11} color="#94a3b8" sx={{ mt: 0.7 }}>
              {subtitle}
            </Typography>
          </Box>

          <Avatar
            variant="rounded"
            sx={{
              width: 52,
              height: 52,
              bgcolor: background,
              color,
              borderRadius: 2.5,
            }}
          >
            {icon}
          </Avatar>
        </Stack>
      </CardContent>
    </Card>
  );

  // --------------------------------
  // INVOICE GENERATION
  // --------------------------------

  const handlinvoicegeneretion = async (id) => {
    setdownloadingId(id);

    try {
      const response = await api.get(`/pdf/admin/${id}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Invoice-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
    } catch (er) {
      Swal.fire({
        icon: "error",
        title: t("viewOrderInvoiceDownloadFailed"),
        text: er.response?.data?.message || er.message,
      });
    } finally {
      setdownloadingId(null);
    }
  };

  // --------------------------------
  // MAIN UI
  // --------------------------------

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f8fafc",
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("viewOrderBreadcrumb") },
          ]}
        />

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3.5,
          }}
        >
          <Box>
            <Typography fontSize={26} fontWeight={800} color="#111827">
              {t("viewOrderManagement")}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={FetchOrders}
            disabled={loading}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: 2,
              borderColor: "#dbe1ea",
              color: "#475569",
              px: 2,
            }}
          >
            {t("viewOrderRefreshOrders")}
          </Button>
        </Stack>

        {/* ORDER STATISTICS */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(4, minmax(0, 1fr))",
            },
            gap: { xs: 2, sm: 2.5 },
            mb: 3.5,
            width: "100%",
          }}
        >
          <StatCard
            title={t("totalOrders")}
            value={totalOrders}
            subtitle={t("viewOrderAllCustomerOrders")}
            icon={<ShoppingBagRoundedIcon />}
            color="#4f46e5"
            background="#eef2ff"
          />

          <StatCard
            title={t("viewOrderPendingOrders")}
            value={pendingOrders}
            subtitle={t("viewOrderWaitingForProcessing")}
            icon={<PendingActionsRoundedIcon />}
            color="#d97706"
            background="#fef3c7"
          />

          <StatCard
            title={t("viewOrderDeliveredOrders")}
            value={deliveredOrders}
            subtitle={t("viewOrderSuccessfullyDelivered")}
            icon={<LocalShippingRoundedIcon />}
            color="#059669"
            background="#d1fae5"
          />

          <StatCard
            title={t("viewOrderCancellationRequests")}
            value={cancellationRequests}
            subtitle={t("viewOrderRequestsAwaitingReview")}
            icon={<CancelPresentationRoundedIcon />}
            color="#dc2626"
            background="#fee2e2"
          />
        </Box>

        {/* ORDER TABLE */}

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            minWidth: 0,
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "stretch", md: "center" },
              }}
            >
              <Box>
                <Typography fontSize={18} fontWeight={800} color="#111827">
                  {t("viewOrderAllOrders")}
                </Typography>

                <Typography fontSize={12} color="#94a3b8" sx={{ mt: 0.5 }}>
                  {t("viewOrderManageCustomerOrders")}
                </Typography>
              </Box>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{
                  width: { xs: "100%", md: "auto" },
                  flexWrap: { sm: "wrap", md: "nowrap" },
                }}
              >
                <TextField
                  size="small"
                  placeholder={t("viewOrderSearchPlaceholder")}
                  value={search}
                  onChange={(e) => {
                    setsearch(e.target.value);
                    setpage(0);
                  }}
                  sx={{
                    width: { xs: "100%", sm: 220 },
                    minWidth: 0,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      fontSize: 13,
                    },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRoundedIcon sx={{ color: "#94a3b8" }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <FormControl
                  size="small"
                  sx={{
                    width: { xs: "100%", sm: 150 },
                    minWidth: 0,
                  }}
                >
                  <InputLabel>{t("viewOrderOrderStatus")}</InputLabel>

                  <Select
                    value={orderfilter}
                    label={t("viewOrderOrderStatus")}
                    onChange={(e) => {
                      setorderfilter(e.target.value);
                      setpage(0);
                    }}
                    sx={{ borderRadius: 2, fontSize: 13 }}
                  >
                    <MenuItem value="All">{t("viewOrderAllOrders")}</MenuItem>
                    <MenuItem value="Pending">{t("pending")}</MenuItem>
                    <MenuItem value="Confirmed">{t("confirmed")}</MenuItem>
                    <MenuItem value="Shipped">{t("shipped")}</MenuItem>
                    <MenuItem value="Out for Delivery">
                      {t("outForDelivery")}
                    </MenuItem>
                    <MenuItem value="Delivered">{t("delivered")}</MenuItem>
                    <MenuItem value="Cancelled">{t("cancelled")}</MenuItem>
                  </Select>
                </FormControl>

                <FormControl
                  size="small"
                  sx={{
                    width: { xs: "100%", sm: 155 },
                    minWidth: 0,
                  }}
                >
                  <InputLabel>{t("viewOrderCancellation")}</InputLabel>

                  <Select
                    value={cancelfilter}
                    label={t("viewOrderCancellation")}
                    onChange={(e) => {
                      setcancelfilter(e.target.value);
                      setpage(0);
                    }}
                    sx={{ borderRadius: 2, fontSize: 13 }}
                  >
                    <MenuItem value="All">
                      {t("viewOrderAllRequests")}
                    </MenuItem>
                    <MenuItem value="Requested">{t("requested")}</MenuItem>
                    <MenuItem value="Pending">{t("pending")}</MenuItem>
                    <MenuItem value="Approved">{t("approved")}</MenuItem>
                    <MenuItem value="Rejected">{t("rejected")}</MenuItem>
                    <MenuItem value="No Request">
                      {t("viewOrderNoRequest")}
                    </MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Stack>
          </Box>

          <Divider />

          {/* TABLE */}

          <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
            <Table sx={{ minWidth: 1250 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#f8fafc",
                    "& th": {
                      color: "#64748b",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 0.6,
                      py: 2,
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #e5e7eb",
                    },
                  }}
                >
                  <TableCell>{t("viewOrderOrderDetails")}</TableCell>
                  <TableCell>{t("customerId")}</TableCell>
                  <TableCell>{t("viewOrderProductDetails")}</TableCell>
                  <TableCell>{t("orderDate")}</TableCell>
                  <TableCell>{t("amount")}</TableCell>
                  <TableCell>{t("viewOrderOrderStatus")}</TableCell>
                  <TableCell>{t("viewOrderCancellation")}</TableCell>
                  <TableCell align="center">{t("action")}</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Stack
                        spacing={1.5}
                        sx={{
                          py: 6,
                          alignItems: "center",
                        }}
                      >
                        <CircularProgress size={30} />
                        <Typography color="#64748b" fontSize={13}>
                          {t("viewOrderLoadingOrders")}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center">
                      <Stack
                        spacing={1}
                        sx={{
                          py: 6,
                          alignItems: "center",
                        }}
                      >
                        <ShoppingBagRoundedIcon
                          sx={{
                            fontSize: 45,
                            color: "#cbd5e1",
                          }}
                        />

                        <Typography fontWeight={700} color="#475569">
                          {t("viewOrderNoOrdersFound")}
                        </Typography>

                        <Typography fontSize={12} color="#94a3b8">
                          {t("viewOrderChangeSearchOrFilters")}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders
                    .slice(page * rowperpage, page * rowperpage + rowperpage)
                    .map((item) => {
                      const orderColor = getOrderColor(item.orderStatus);

                      const cancellationColor = getCancelColor(
                        item.cancellation?.status,
                      );

                      const cancellationPending = [
                        "Requested",
                        "Pending",
                      ].includes(item.cancellation?.status);

                      const selectedCancel = cancelstatus[item._id] || "";

                      return (
                        <TableRow
                          key={item._id}
                          hover
                          sx={{
                            "& td": {
                              py: 2,
                              borderBottom: "1px solid #f1f5f9",
                            },
                            "&:hover": {
                              bgcolor: "#f8faff",
                            },
                          }}
                        >
                          {/* ORDER DETAILS */}

                          <TableCell>
                            <Typography
                              fontWeight={800}
                              fontSize={13}
                              color="#1e293b"
                            >
                              {item.orderNumber}
                            </Typography>

                            <Typography
                              fontSize={10}
                              color="#94a3b8"
                              sx={{ mt: 0.5 }}
                            >
                              {t("viewOrderId")}:{" "}
                              {String(item._id || "").slice(-8)}
                            </Typography>
                          </TableCell>

                          {/* CUSTOMER ID */}

                          <TableCell>
                            <Typography
                              fontSize={12}
                              fontWeight={600}
                              color="#475569"
                            >
                              {item.userId.username}
                              <br />
                              {String(item.userId._id)}
                            </Typography>
                          </TableCell>

                          {/* PRODUCT DETAILS */}

                          <TableCell>
                            <Stack spacing={1.5}>
                              {item.products?.map((product, index) => (
                                <Stack
                                  key={product._id || index}
                                  direction="row"
                                  spacing={1.2}
                                  sx={{ alignItems: "center" }}
                                >
                                  <Avatar
                                    variant="rounded"
                                    src={
                                      product.image
                                        ? product.image.startsWith("http")
                                          ? product.image
                                          : `${api_url}/${product.image.replace(/^\/+/, "")}`
                                        : ""
                                    }
                                    sx={{
                                      width: 42,
                                      height: 42,
                                      bgcolor: "#f1f5f9",
                                      borderRadius: 2,
                                    }}
                                  >
                                    <Inventory2RoundedIcon fontSize="small" />
                                  </Avatar>

                                  <Box>
                                    <Typography
                                      fontSize={12}
                                      fontWeight={700}
                                      color="#334155"
                                    >
                                      {product.name}
                                    </Typography>

                                    <Typography fontSize={10} color="#94a3b8">
                                      {t("quantity")}: {product.quantity} × ₹
                                      {formatNumber(product.price)}
                                    </Typography>
                                  </Box>
                                </Stack>
                              ))}
                            </Stack>
                          </TableCell>

                          {/* ORDER DATE */}

                          <TableCell>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignItems: "center" }}
                            >
                              <CalendarMonthOutlinedIcon
                                sx={{
                                  fontSize: 17,
                                  color: "#94a3b8",
                                }}
                              />

                              <Typography fontSize={12} color="#475569">
                                {formatDate(item.createdAt)}
                              </Typography>
                            </Stack>
                          </TableCell>

                          {/* AMOUNT */}

                          <TableCell>
                            <Typography
                              fontWeight={800}
                              fontSize={13}
                              color="#4f46e5"
                            >
                              ₹{formatNumber(item.grandTotal)}
                            </Typography>
                          </TableCell>

                          {/* ORDER STATUS */}

                          <TableCell>
                            {["Delivered", "Cancelled"].includes(
                              item.orderStatus,
                            ) ? (
                              <Chip
                                size="small"
                                label={translateStatus(item.orderStatus)}
                                sx={{
                                  width: "fit-content",
                                  bgcolor: orderColor.bg,
                                  color: orderColor.color,
                                  fontWeight: 800,
                                  fontSize: 11,
                                  borderRadius: 1.5,
                                }}
                              />
                            ) : (
                              <Stack spacing={1}>
                                <Chip
                                  size="small"
                                  label={translateStatus(item.orderStatus)}
                                  sx={{
                                    width: "fit-content",
                                    bgcolor: orderColor.bg,
                                    color: orderColor.color,
                                    fontWeight: 800,
                                    fontSize: 10,
                                    borderRadius: 1.5,
                                  }}
                                />

                                <Select
                                  size="small"
                                  value={status[item._id] ?? item.orderStatus}
                                  onChange={(e) =>
                                    handlstatusupdate(item._id, e.target.value)
                                  }
                                  sx={{
                                    minWidth: 145,
                                    fontSize: 11,
                                    borderRadius: 1.8,
                                    bgcolor: "#fff",
                                  }}
                                >
                                  <MenuItem value="Pending">
                                    {t("pending")}
                                  </MenuItem>
                                  <MenuItem value="Confirmed">
                                    {t("confirmed")}
                                  </MenuItem>
                                  <MenuItem value="Shipped">
                                    {t("shipped")}
                                  </MenuItem>
                                  <MenuItem value="Out for Delivery">
                                    {t("outForDelivery")}
                                  </MenuItem>
                                  <MenuItem value="Delivered">
                                    {t("delivered")}
                                  </MenuItem>
                                </Select>

                                {status[item._id] &&
                                  status[item._id] !== item.orderStatus && (
                                    <Button
                                      variant="contained"
                                      size="small"
                                      onClick={() =>
                                        handlupdate(item._id, status[item._id])
                                      }
                                      sx={{
                                        textTransform: "none",
                                        fontSize: 10,
                                        fontWeight: 700,
                                        bgcolor: "#4f46e5",
                                        borderRadius: 1.5,
                                        boxShadow: "none",
                                        "&:hover": {
                                          bgcolor: "#4338ca",
                                          boxShadow: "none",
                                        },
                                      }}
                                    >
                                      {t("viewOrderSaveStatus")}
                                    </Button>
                                  )}
                              </Stack>
                            )}
                          </TableCell>

                          {/* CANCELLATION */}

                          <TableCell>
                            <Stack spacing={1}>
                              {item.cancellation?.status ? (
                                <Chip
                                  size="small"
                                  label={translateStatus(
                                    item.cancellation.status,
                                  )}
                                  sx={{
                                    width: "fit-content",
                                    bgcolor: cancellationColor.bg,
                                    color: cancellationColor.color,
                                    fontWeight: 800,
                                    fontSize: 10,
                                  }}
                                />
                              ) : (
                                <Typography fontSize={11} color="#94a3b8">
                                  {t("viewOrderNoRequest")}
                                </Typography>
                              )}

                              {item.cancellation?.reason && (
                                <Tooltip title={item.cancellation.reason}>
                                  <Typography
                                    fontSize={10}
                                    color="#64748b"
                                    sx={{
                                      maxWidth: 145,
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {t("viewOrderReason")}:{" "}
                                    {item.cancellation.reason}
                                  </Typography>
                                </Tooltip>
                              )}

                              {cancellationPending && (
                                <>
                                  <Select
                                    size="small"
                                    displayEmpty
                                    value={selectedCancel}
                                    onChange={(e) =>
                                      handlcancelselect(
                                        item._id,
                                        e.target.value,
                                      )
                                    }
                                    sx={{
                                      minWidth: 125,
                                      fontSize: 11,
                                      borderRadius: 1.8,
                                    }}
                                  >
                                    <MenuItem value="" disabled>
                                      {t("viewOrderSelectAction")}
                                    </MenuItem>
                                    <MenuItem value="Approved">
                                      {t("viewOrderApprove")}
                                    </MenuItem>
                                    <MenuItem value="Rejected">
                                      {t("viewOrderReject")}
                                    </MenuItem>
                                  </Select>

                                  {selectedCancel && (
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color={
                                        selectedCancel === "Approved"
                                          ? "success"
                                          : "error"
                                      }
                                      onClick={() =>
                                        handlcancelstatus(
                                          item._id,
                                          selectedCancel,
                                        )
                                      }
                                      sx={{
                                        fontSize: 10,
                                        textTransform: "none",
                                        boxShadow: "none",
                                      }}
                                    >
                                      {t("viewOrderConfirm")}
                                    </Button>
                                  )}
                                </>
                              )}
                            </Stack>
                          </TableCell>

                          {/* ACTIONS */}

                          <TableCell align="center">
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              <Tooltip title={t("viewOrderViewDetails")}>
                                <IconButton
                                  onClick={() => {
                                    const productId =
                                      item.products?.[0]?.productId;

                                    if (!productId) {
                                      Swal.fire(
                                        t("viewOrderDetailsUnavailable"),
                                        t("viewOrderNoProductAvailable"),
                                        "info",
                                      );
                                      return;
                                    }

                                    navigate(`/admin/single/view/${item._id}`, {
                                      state: { from: "order" },
                                    });
                                  }}
                                  sx={{
                                    bgcolor: "#eef2ff",
                                    color: "#4f46e5",
                                    borderRadius: 2,
                                    "&:hover": {
                                      bgcolor: "#c7d2fe",
                                    },
                                  }}
                                >
                                  <VisibilityOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>

                              {item.orderStatus === "Delivered" && (
                                <Tooltip title={t("viewOrderDownloadInvoice")}>
                                  <span>
                                    <IconButton
                                      disabled={downloadingId === item._id}
                                      onClick={() =>
                                        handlinvoicegeneretion(item._id)
                                      }
                                      sx={{
                                        bgcolor: "#E8EEFF",
                                        color: "#3457D5",
                                        borderRadius: 2,
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                          bgcolor: "#3457D5",
                                          color: "#FFFFFF",
                                          transform: "translateY(-2px)",
                                          boxShadow:
                                            "0 4px 10px rgba(52,87,213,0.25)",
                                        },
                                      }}
                                    >
                                      {downloadingId === item._id ? (
                                        <CircularProgress size={18} />
                                      ) : (
                                        <FileCopyOutlinedIcon />
                                      )}
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* PAGINATION */}

          <Divider />

          <TablePagination
            component="div"
            count={filteredOrders.length}
            page={Math.min(
              page,
              Math.max(0, Math.ceil(filteredOrders.length / rowperpage) - 1),
            )}
            rowsPerPage={rowperpage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsChange}
            rowsPerPageOptions={[5, 10, 15, 25]}
            labelRowsPerPage={t("viewOrderRowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              t("paginationDisplayedRows", {
                from,
                to,
                count: count !== -1 ? count : t("moreThan", { count: to }),
              })
            }
            sx={{
              bgcolor: "#fafbfc",
              border: "none",
              "& .MuiTablePagination-toolbar": {
                minHeight: 60,
              },
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                {
                  fontSize: 12,
                  color: "#64748b",
                },
            }}
          />
        </Paper>

        {/* FOOTER */}

        <Box sx={{ textAlign: "center", mt: 4, pb: 2 }}>
          <Typography fontSize={11} color="#94a3b8">
            {t("viewOrderFooter")}
          </Typography>
        </Box>
      </Box>
    </AdminDrawer>
  );
}