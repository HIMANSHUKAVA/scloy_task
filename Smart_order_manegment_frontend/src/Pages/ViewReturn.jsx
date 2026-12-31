
import React, { useEffect, useMemo, useState } from "react";
import Drawers1 from "../Component/Drawers1";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";

import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SearchIcon from "@mui/icons-material/Search";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupportedOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ReplayIcon from "@mui/icons-material/Replay";
import PendingActionsIcon from "@mui/icons-material/PendingActions";

const BASE_URL = "http://localhost:5600";

const filters = [
  "All",
  "Requested",
  "Approved",
  "Product Received",
  "Rejected",
  "Completed",
  "Cancelled",
];

const getImageUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

const formatDate = (date, notAvailableText) => {
  if (!date) return notAvailableText;

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Requested: {
      color: "#B7791F",
      bg: "#FFF7DB",
      icon: <HourglassEmptyIcon fontSize="small" />,
    },
    Approved: {
      color: "#1976D2",
      bg: "#E3F2FD",
      icon: <CheckCircleOutlineIcon fontSize="small" />,
    },
    "Product Received": {
      color: "#7B1FA2",
      bg: "#F3E5F5",
      icon: <Inventory2OutlinedIcon fontSize="small" />,
    },
    Rejected: {
      color: "#D32F2F",
      bg: "#FDECEC",
      icon: <CancelOutlinedIcon fontSize="small" />,
    },
    Completed: {
      color: "#16834A",
      bg: "#E7F6EC",
      icon: <VerifiedUserOutlinedIcon fontSize="small" />,
    },
    Cancelled: {
      color: "#64748B",
      bg: "#F1F5F9",
      icon: <CancelOutlinedIcon fontSize="small" />,
    },
  };

  return (
    styles[status] || {
      color: "#64748B",
      bg: "#F1F5F9",
      icon: <InfoOutlinedIcon fontSize="small" />,
    }
  );
};

export default function ViewReturn() {
  const { t } = useTranslation();

  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    let mounted = true;

    const fetchReturns = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get("/r/api/my-returns");

        if (mounted) {
          setdeta(Array.isArray(res.data?.data) ? res.data.data : []);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              t("unableFetchReturns")
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchReturns();

    return () => {
      mounted = false;
    };
  }, [t]);

  const stats = useMemo(() => {
    return [
      {
        title: t("totalRequests"),
        value: deta.length,
        icon: <AssignmentReturnIcon />,
        color: "#2563EB",
        bg: "#EFF6FF",
      },
      {
        title: t("pending"),
        value: deta.filter((item) => item.Status === "Requested").length,
        icon: <PendingActionsIcon />,
        color: "#D97706",
        bg: "#FFF7ED",
      },
      {
        title: t("approved"),
        value: deta.filter(
          (item) =>
            item.Status === "Approved" ||
            item.Status === "Product Received"
        ).length,
        icon: <CheckCircleOutlineIcon />,
        color: "#7C3AED",
        bg: "#F5F3FF",
      },
      {
        title: t("rejected"),
        value: deta.filter((item) => item.Status === "Rejected").length,
        icon: <CancelOutlinedIcon />,
        color: "#DC2626",
        bg: "#FEF2F2",
      },
      {
        title: t("completed"),
        value: deta.filter((item) => item.Status === "Completed").length,
        icon: <VerifiedUserOutlinedIcon />,
        color: "#059669",
        bg: "#ECFDF5",
      },
    ];
  }, [deta, t]);

  const filteredRequests = useMemo(() => {
    return deta.filter((item) => {
      const productName = item.Product_ID?.productName || "";
      const orderNumber = item.Order_ID?.orderNumber || "";
      const requestId = item._id || "";
      const searchText = search.toLowerCase();

      const matchesSearch =
        productName.toLowerCase().includes(searchText) ||
        orderNumber.toLowerCase().includes(searchText) ||
        requestId.toLowerCase().includes(searchText);

      const matchesFilter =
        activeFilter === "All" || item.Status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [deta, search, activeFilter]);

  const getFilterLabel = (filter) => {
    const filterKeys = {
      All: "all",
      Requested: "requested",
      Approved: "approved",
      "Product Received": "productReceived",
      Rejected: "rejected",
      Completed: "completed",
      Cancelled: "cancelled",
    };

    return t(filterKeys[filter] || filter);
  };

  const getStatusLabel = (status) => {
    const statusKeys = {
      Requested: "requested",
      Approved: "approved",
      "Product Received": "productReceived",
      Rejected: "rejected",
      Completed: "completed",
      Cancelled: "cancelled",
    };

    return t(statusKeys[status] || "unknown");
  };

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          maxWidth: 1500,
          mx: "auto",
          bgcolor: "#F5F7FC",
          px: { xs: 1.5, sm: 2.5, md: 4 },
          pt: { xs: 8, md: 9 },
          pb: 4,
          boxSizing: "border-box",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          backPath="/user/myorder"
          breadcrumbs={[
            { label: t("dashboard"), path: "/home" },
            { label: t("returnRefundRequests") },
          ]}
        />

        {/* PAGE HEADER */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            mb: 3,
            color: "#fff",
            borderRadius: 4,
            background:
              "linear-gradient(120deg, #123B76 0%, #1565C0 55%, #1976D2 100%)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: 220,
              height: 220,
              borderRadius: "50%",
              bgcolor: "rgba(255,255,255,0.06)",
              right: -50,
              top: -100,
            }}
          />

          <Stack
            sx={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 2,
            }}
          >
            <Avatar
              variant="rounded"
              sx={{
                width: 65,
                height: 65,
                bgcolor: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: 3,
                flexShrink: 0,
              }}
            >
              <AssignmentReturnIcon sx={{ fontSize: 36 }} />
            </Avatar>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ fontSize: { xs: 24, sm: 30 } }}
              >
                {t("myReturnRequests")}
              </Typography>

              <Typography
                variant="body2"
                sx={{ mt: 0.7, color: "rgba(255,255,255,0.85)" }}
              >
                {t("trackReturnRequests")}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        {/* STATISTICS */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              md: "repeat(3, minmax(0, 1fr))",
              lg: "repeat(5, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
            width: "100%",
          }}
        >
          {stats.map((item) => (
            <Paper
              key={item.title}
              elevation={0}
              sx={{
                p: 2.2,
                minHeight: 105,
                display: "flex",
                alignItems: "center",
                borderRadius: 3,
                border: "1px solid #E8EDF5",
                boxSizing: "border-box",
                transition: "0.25s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: "0 8px 22px rgba(15,23,42,0.07)",
                },
              }}
            >
              <Stack
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 1.5,
                  width: "100%",
                  minWidth: 0,
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: item.bg,
                    color: item.color,
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Avatar>

                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h5" fontWeight={800} color="#172033">
                    {item.value}
                  </Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", lineHeight: 1.4 }}
                  >
                    {item.title}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          ))}
        </Box>

        {/* SEARCH AND FILTER */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            mb: 3,
            borderRadius: 3,
            border: "1px solid #E8EDF5",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <Stack
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "stretch", md: "center" },
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h6" fontWeight={800} color="#172033">
                {t("allRequests")}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {t("findReturnRequests")}
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder={t("searchReturnPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{
                width: { xs: "100%", md: 360 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: "#FAFBFD",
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
          </Stack>

          <Stack
            sx={{
              display: "flex",
              flexDirection: "row",
              gap: 1,
              mt: 2.5,
              overflowX: "auto",
              pb: 1,
              width: "100%",
              "&::-webkit-scrollbar": {
                height: 4,
              },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "#CBD5E1",
                borderRadius: 5,
              },
            }}
          >
            {filters.map((filter) => (
              <Chip
                key={filter}
                label={getFilterLabel(filter)}
                clickable
                onClick={() => setActiveFilter(filter)}
                sx={{
                  flexShrink: 0,
                  fontWeight: 700,
                  borderRadius: 2,
                  height: 38,
                  bgcolor:
                    activeFilter === filter ? "#1565C0" : "#F1F5F9",
                  color:
                    activeFilter === filter ? "#fff" : "#475569",
                  "&:hover": {
                    bgcolor:
                      activeFilter === filter ? "#0D47A1" : "#E2E8F0",
                  },
                }}
              />
            ))}
          </Stack>
        </Paper>

        {/* LOADING */}
        {loading && (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <CircularProgress />

            <Typography sx={{ mt: 2 }} color="text.secondary">
              {t("loadingReturnRequests")}
            </Typography>
          </Box>
        )}

        {/* ERROR */}
        {!loading && error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredRequests.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              textAlign: "center",
              py: 7,
              px: 2,
              borderRadius: 4,
              border: "1px solid #E8EDF5",
            }}
          >
            <Avatar
              sx={{
                width: 75,
                height: 75,
                mx: "auto",
                mb: 2,
                bgcolor: "#EFF6FF",
                color: "#2563EB",
              }}
            >
              <AssignmentReturnIcon sx={{ fontSize: 38 }} />
            </Avatar>

            <Typography variant="h6" fontWeight={800}>
              {t("noReturnRequestsFound")}
            </Typography>

            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ mt: 1 }}
            >
              {search || activeFilter !== "All"
                ? t("changeSearchOrFilter")
                : t("noReturnRequestsYet")}
            </Typography>

            <Button
              variant="outlined"
              sx={{ mt: 2, borderRadius: 2 }}
              onClick={() => {
                setSearch("");
                setActiveFilter("All");
              }}
            >
              {t("clearFilters")}
            </Button>
          </Paper>
        )}

        {/* REQUEST CARDS */}
        {!loading &&
          !error &&
          filteredRequests.map((item) => {
            const product = item.Product_ID || {};
            const order = item.Order_ID || {};
            const statusStyle = getStatusStyle(item.Status);

            const orderProduct = order.products?.find(
              (p) => String(p.productId) === String(product._id)
            );

            const productImage =
              product.productImage || orderProduct?.image;

            const quantity = orderProduct?.quantity || 1;

            return (
              <Card
                key={item._id}
                elevation={0}
                sx={{
                  mb: 2.5,
                  borderRadius: 3.5,
                  border: "1px solid #E5EAF2",
                  overflow: "hidden",
                  transition: "0.25s",
                  "&:hover": {
                    borderColor: "#B6D2F5",
                    boxShadow: "0 10px 30px rgba(15,23,42,0.07)",
                  },
                }}
              >
                <CardContent
                  sx={{
                    p: { xs: 2, sm: 2.5 },
                    "&:last-child": {
                      pb: { xs: 2, sm: 2.5 },
                    },
                  }}
                >
                  {/* CARD HEADER */}
                  <Stack
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", sm: "center" },
                      gap: 1.5,
                    }}
                  >
                    <Stack
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 1.5,
                        minWidth: 0,
                      }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: "#EFF6FF",
                          color: "#2563EB",
                          width: 40,
                          height: 40,
                          flexShrink: 0,
                        }}
                      >
                        <ReceiptLongIcon fontSize="small" />
                      </Avatar>

                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          fontWeight={800}
                          fontSize={14}
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {order.orderNumber || t("orderUnavailable")}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {t("requestId")}: {item._id}
                        </Typography>
                      </Box>
                    </Stack>

                    <Chip
                      icon={statusStyle.icon}
                      label={getStatusLabel(item.Status)}
                      sx={{
                        bgcolor: statusStyle.bg,
                        color: statusStyle.color,
                        fontWeight: 800,
                        borderRadius: 2,
                        flexShrink: 0,
                        "& .MuiChip-icon": {
                          color: statusStyle.color,
                        },
                      }}
                    />
                  </Stack>

                  <Divider sx={{ my: 2.5 }} />

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "minmax(0, 1fr)",
                        md: "minmax(0, 1fr) 340px",
                      },
                      gap: { xs: 2.5, md: 3 },
                      alignItems: "start",
                      width: "100%",
                    }}
                  >
                    {/* LEFT SIDE */}
                    <Box sx={{ minWidth: 0 }}>
                      <Stack
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          alignItems: { xs: "flex-start", sm: "center" },
                          gap: 2,
                        }}
                      >
                        <Box
                          sx={{
                            width: { xs: 130, sm: 120 },
                            height: 120,
                            flexShrink: 0,
                            bgcolor: "#F8FAFC",
                            borderRadius: 2.5,
                            border: "1px solid #EDF0F5",
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {productImage ? (
                            <Box
                              component="img"
                              src={getImageUrl(productImage)}
                              alt={product.productName || t("product")}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                                p: 1,
                                boxSizing: "border-box",
                              }}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <ImageNotSupportedOutlinedIcon
                              sx={{ fontSize: 35, color: "#94A3B8" }}
                            />
                          )}
                        </Box>

                        <Box sx={{ minWidth: 0, width: "100%" }}>
                          <Typography
                            variant="h6"
                            fontWeight={800}
                            color="#172033"
                            sx={{
                              fontSize: { xs: 16, sm: 19 },
                              overflowWrap: "anywhere",
                            }}
                          >
                            {product.productName || t("product")}
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.5 }}
                          >
                            {t("sku")}: {product.sku || "N/A"}
                          </Typography>

                          <Stack
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              flexWrap: "wrap",
                              gap: 1,
                              mt: 1.5,
                            }}
                          >
                            <Chip
                              size="small"
                              icon={<CurrencyRupeeIcon />}
                              label={formatPrice(product.price)}
                              sx={{
                                bgcolor: "#F0FDF4",
                                color: "#15803D",
                                fontWeight: 800,
                              }}
                            />

                            <Chip
                              size="small"
                              label={`${t("quantity")}: ${quantity}`}
                              sx={{
                                bgcolor: "#F1F5F9",
                                color: "#475569",
                                fontWeight: 700,
                              }}
                            />
                          </Stack>
                        </Box>
                      </Stack>

                      {/* DESCRIPTION */}
                      <Box
                        sx={{
                          mt: 2.5,
                          p: 2,
                          bgcolor: "#F8FAFC",
                          border: "1px solid #EEF2F7",
                          borderRadius: 2.5,
                        }}
                      >
                        <Typography
                          variant="caption"
                          fontWeight={800}
                          color="#64748B"
                        >
                          {t("requestDescription")}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="#334155"
                          sx={{
                            mt: 0.8,
                            lineHeight: 1.7,
                            overflowWrap: "anywhere",
                          }}
                        >
                          {item.Description || t("noDescriptionProvided")}
                        </Typography>
                      </Box>
                    </Box>

                    {/* RIGHT SIDE */}
                    <Paper
                      elevation={0}
                      sx={{
                        width: "100%",
                        minWidth: 0,
                        p: { xs: 2, sm: 2.5 },
                        bgcolor: "#F8FAFC",
                        border: "1px solid #EEF2F7",
                        borderRadius: 2.5,
                        boxSizing: "border-box",
                      }}
                    >
                      <Typography
                        fontWeight={800}
                        fontSize={16}
                        color="#172033"
                        sx={{ mb: 2.5 }}
                      >
                        {t("requestInformation")}
                      </Typography>

                      <Stack
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 2,
                        }}
                      >
                        <Stack
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {t("requestType")}
                          </Typography>

                          <Chip
                            size="small"
                            icon={<ReplayIcon />}
                            label={
                              item.Request_Type
                                ? t(
                                    item.Request_Type === "Return"
                                      ? "return"
                                      : item.Request_Type === "Replacement"
                                        ? "replacement"
                                        : "unknown"
                                  )
                                : "N/A"
                            }
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 700 }}
                          />
                        </Stack>

                        <Divider />

                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {t("reason")}
                          </Typography>

                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{ mt: 0.5, overflowWrap: "anywhere" }}
                          >
                            {item.Reason || "N/A"}
                          </Typography>
                        </Box>

                        <Divider />

                        <Stack
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Stack
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 0.8,
                            }}
                          >
                            <CalendarMonthIcon
                              sx={{ fontSize: 18, color: "#64748B" }}
                            />

                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              {t("requestedOn")}
                            </Typography>
                          </Stack>

                          <Typography variant="body2" fontWeight={700}>
                            {formatDate(
                              item.Requested_At || item.createdAt,
                              t("notAvailable")
                            )}
                          </Typography>
                        </Stack>

                        <Divider />

                        <Stack
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                          >
                            {t("orderTotal")}
                          </Typography>

                          <Typography
                            variant="body2"
                            fontWeight={800}
                            color="#15803D"
                          >
                            {formatPrice(order.grandTotal)}
                          </Typography>
                        </Stack>

                        {item.Approved_At && (
                          <>
                            <Divider />

                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {t("approvedOn")}
                              </Typography>

                              <Typography
                                variant="body2"
                                fontWeight={700}
                                sx={{ mt: 0.5 }}
                              >
                                {formatDate(
                                  item.Approved_At,
                                  t("notAvailable")
                                )}
                              </Typography>
                            </Box>
                          </>
                        )}
                      </Stack>
                    </Paper>
                  </Box>

                  {/* ADMIN REASON */}
                  {item.Status === "Rejected" && item.Admin_Reason && (
                    <Alert
                      severity="error"
                      sx={{ mt: 2.5, borderRadius: 2 }}
                    >
                      <Typography fontWeight={800} variant="body2">
                        {t("rejectionReason")}
                      </Typography>

                      <Typography variant="body2">
                        {item.Admin_Reason}
                      </Typography>
                    </Alert>
                  )}

                  {/* UPLOADED IMAGES */}
                  {Array.isArray(item.Images) && item.Images.length > 0 && (
                    <Box sx={{ mt: 2.5 }}>
                      <Typography
                        variant="body2"
                        fontWeight={800}
                        sx={{ mb: 1.5 }}
                      >
                        {t("uploadedImages")}
                      </Typography>

                      <Stack
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          flexWrap: "wrap",
                          gap: 1.5,
                        }}
                      >
                        {item.Images.map((image, index) => (
                          <Box
                            key={`${image}-${index}`}
                            component="img"
                            src={getImageUrl(image)}
                            alt={`${t("returnEvidence")} ${index + 1}`}
                            sx={{
                              width: 75,
                              height: 75,
                              objectFit: "cover",
                              borderRadius: 2,
                              border: "1px solid #E2E8F0",
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {/* FOOTER */}
                  <Divider sx={{ my: 2.5 }} />

                  <Stack
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      alignItems: { xs: "flex-start", sm: "center" },
                      justifyContent: "space-between",
                      gap: 1.5,
                    }}
                  >
                    <Stack
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <VerifiedUserOutlinedIcon
                        sx={{ fontSize: 18, color: "#64748B" }}
                      />

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {t("secureRequestMessage")}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      fontWeight={700}
                    >
                      {t("lastUpdated")}:{" "}
                      {formatDate(item.updatedAt, t("notAvailable"))}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
      </Box>
    </Drawers1>
  );
}
