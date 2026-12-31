import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Avatar from "@mui/material/Avatar";

import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

export default function Viewsinglecoupan() {
  const { t, i18n } = useTranslation();

  const { id } = useParams();
  const navigate = useNavigate();

  const [coupan, setcoupan] = useState(null);
  const [usage, setusage] = useState([]);
  const [loading, setloading] = useState(true);
  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  const getcoupandata = async () => {
    setloading(true);

    try {
      const [couponres, usageres] = await Promise.all([
        api.get(`/coupan/${id}`),
        api.get(`/coupan/usage/${id}`),
      ]);

      setcoupan(couponres.data.data || couponres.data);

      const usageData = usageres.data.data || usageres.data;

      setusage(
        Array.isArray(usageData)
          ? usageData
          : usageData?.usageDetails || []
      );
    } catch (error) {
      void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coZXJyb3Ip__*/;

      Swal.fire({
        icon: "error",
        title: t("viewsingleCouponUnableToLoad"),
        text:
          error.response?.data?.message ||
          t("viewsingleCouponFetchError"),
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    getcoupandata();
  }, [id]);

  const formatdate = (date) => {
    if (!date) return "-";

    const locale =
      i18n.language?.startsWith("hi")
        ? "hi-IN"
        : i18n.language?.startsWith("gu")
          ? "gu-IN"
          : "en-IN";

    return new Date(date).toLocaleDateString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatcurrency = (amount) => {
    const locale =
      i18n.language?.startsWith("hi")
        ? "hi-IN"
        : i18n.language?.startsWith("gu")
          ? "gu-IN"
          : "en-IN";

    return `₹${Number(amount || 0).toLocaleString(locale)}`;
  };

  const getusername = (item) => {
    if (!item?.userId) return t("unknown");

    if (typeof item.userId === "object") {
      return (
        item.userId.username ||
        item.userId.name ||
        item.userId.email ||
        t("unknown")
      );
    }

    return String(item.userId);
  };

  const getuseremail = (item) => {
    if (typeof item?.userId === "object") {
      return item.userId.email || "-";
    }

    return "-";
  };

  const getorderid = (item) => {
    if (!item?.orderId) return "-";

    if (typeof item.orderId === "object") {
      return (
        item.orderId.Order_Number ||
        item.orderId.orderNumber ||
        item.orderId._id ||
        "-"
      );
    }

    return String(item.orderId);
  };

  const handlepagechange = (event, newpage) => {
    setpage(newpage);
  };

  const handlerowchange = (event) => {
    setrowperpage(parseInt(event.target.value, 10));
    setpage(0);
  };

  if (loading) {
    return (
      <AdminDrawer>
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            bgcolor: "#f8fafc",
          }}
        >
          <CircularProgress sx={{ color: "#4f46e5" }} />

          <Typography color="text.secondary">
            {t("viewsingleCouponLoading")}
          </Typography>
        </Box>
      </AdminDrawer>
    );
  }

  if (!coupan) {
    return (
      <AdminDrawer>
        <Box sx={{ p: 4, bgcolor: "#f8fafc", minHeight: "100vh" }}>
          <Typography variant="h6" fontWeight={700}>
            {t("viewsingleCouponNotFound")}
          </Typography>

          <Button
            sx={{ mt: 2 }}
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
          >
            {t("goBack")}
          </Button>
        </Box>
      </AdminDrawer>
    );
  }

  const totaldiscount = usage.reduce(
    (total, item) => total + Number(item.discountAmount || 0),
    0
  );

  const detailcards = [
    {
      title: t("viewsingleCouponDiscountType"),
      value: coupan.discountType,
      icon: <LocalOfferOutlinedIcon />,
      color: "#6366f1",
      bgcolor: "#eef2ff",
    },
    {
      title: t("viewsingleCouponDiscountValue"),
      value:
        coupan.discountType === "Percentage"
          ? `${coupan.discountValue}%`
          : formatcurrency(coupan.discountValue),
      icon: <CurrencyRupeeIcon />,
      color: "#059669",
      bgcolor: "#ecfdf5",
    },
    {
      title: t("viewsingleCouponMinimumOrder"),
      value: formatcurrency(coupan.minOrderAmount),
      icon: <ShoppingCartOutlinedIcon />,
      color: "#d97706",
      bgcolor: "#fffbeb",
    },
    {
      title: t("viewsingleCouponMaximumDiscount"),
      value:
        coupan.maxDiscount !== null &&
        coupan.maxDiscount !== undefined &&
        coupan.maxDiscount !== ""
          ? formatcurrency(coupan.maxDiscount)
          : t("viewsingleCouponNotSet"),
      icon: <LocalOfferOutlinedIcon />,
      color: "#0891b2",
      bgcolor: "#ecfeff",
    },
  ];

  const summarycards = [
    {
      title: t("viewsingleCouponTotalUsage"),
      value: `${coupan.usedCount || 0} / ${coupan.usageLimit}`,
      icon: <HistoryOutlinedIcon />,
      color: "#6366f1",
      bgcolor: "#eef2ff",
    },
    {
      title: t("viewsingleCouponRemainingUsage"),
      value: Math.max(
        0,
        Number(coupan.usageLimit || 0) -
          Number(coupan.usedCount || 0)
      ),
      icon: <GroupsOutlinedIcon />,
      color: "#059669",
      bgcolor: "#ecfdf5",
    },
    {
      title: t("viewsingleCouponTotalDiscountGiven"),
      value: formatcurrency(totaldiscount),
      icon: <CurrencyRupeeIcon />,
      color: "#d97706",
      bgcolor: "#fffbeb",
    },
  ];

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
          title={t("viewsingleCouponDetailsTitle")}
          subtitle={t("viewsingleCouponDetailsSubtitle")}
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("viewsingleCouponCoupons"),
              path: "/admin/viewcoupan",
            },
            { label: t("viewsingleCouponDetailsTitle") },
          ]}
        />

        {/* Coupon Main Header */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            border: "1px solid #e5e7eb",
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Avatar
                variant="rounded"
                sx={{
                  width: 65,
                  height: 65,
                  bgcolor: "#4f46e5",
                  borderRadius: 2,
                }}
              >
                <ConfirmationNumberOutlinedIcon sx={{ fontSize: 38 }} />
              </Avatar>

              <Box>
                <Typography variant="h5" fontWeight={800} color="#111827">
                  {coupan.couponCode}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  {t("viewsingleCouponInformationUsageOverview")}
                </Typography>

                <Chip
                  size="small"
                  label={
                    coupan.isActive
                      ? t("viewsingleCouponActive")
                      : t("viewsingleCouponInactive")
                  }
                  sx={{
                    mt: 1,
                    fontWeight: 700,
                    bgcolor: coupan.isActive ? "#d1fae5" : "#e5e7eb",
                    color: coupan.isActive ? "#047857" : "#475569",
                  }}
                />
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Coupon Summary */}
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {summarycards.map((item, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #e5e7eb",
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: item.bgcolor,
                      color: item.color,
                      width: 50,
                      height: 50,
                    }}
                  >
                    {item.icon}
                  </Avatar>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {item.title}
                    </Typography>

                    <Typography variant="h5" fontWeight={800} color="#111827">
                      {item.value}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Coupon Details */}
        <Paper
          elevation={0}
          sx={{
            mt: 7,
            p: { xs: 2, md: 3 },
            border: "1px solid #e5e7eb",
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <LocalOfferOutlinedIcon sx={{ color: "#4f46e5" }} />

            <Typography variant="h6" fontWeight={800}>
              {t("viewsingleCouponInformation")}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={3}>
            {detailcards.map((item, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: item.bgcolor,
                    borderRadius: 2,
                    height: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ color: item.color }}>{item.icon}</Box>

                    <Typography variant="body2" color="text.secondary">
                      {item.title}
                    </Typography>
                  </Box>

                  <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{ mt: 1, color: "#111827" }}
                  >
                    {item.value}
                  </Typography>
                </Box>
              </Grid>
            ))}

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
                <CalendarMonthOutlinedIcon color="action" />

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {t("viewsingleCouponStartDate")}
                  </Typography>

                  <Typography fontWeight={700}>
                    {formatdate(coupan.startDate)}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CalendarMonthOutlinedIcon color="action" />

                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {t("viewsingleCouponExpiryDate")}
                  </Typography>

                  <Typography fontWeight={700}>
                    {formatdate(coupan.expiryDate)}
                  </Typography>
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 2 }}>
                <CheckCircleOutlineIcon color="action" />

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {t("viewsingleCouponStatus")}
                  </Typography>

                  <Typography fontWeight={700}>
                    {coupan.isActive
                      ? t("viewsingleCouponActive")
                      : t("viewsingleCouponInactive")}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Usage History */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            border: "1px solid #e5e7eb",
            borderRadius: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 1,
            }}
          >
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <HistoryOutlinedIcon sx={{ color: "#4f46e5" }} />

                <Typography variant="h6" fontWeight={800}>
                  {t("viewsingleCouponUsageHistory")}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary">
                {t("viewsingleCouponCustomersUsed")}
              </Typography>
            </Box>

            <Chip
              label={`${usage.length} ${t("viewsingleCouponRecords")}`}
              sx={{
                bgcolor: "#eef2ff",
                color: "#4f46e5",
                fontWeight: 700,
              }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <TableContainer
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: 2,
              overflowX: "auto",
            }}
          >
            <Table sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#eef2ff",
                    "& th": {
                      fontWeight: 800,
                      color: "#1e293b",
                      whiteSpace: "nowrap",
                    },
                  }}
                >
                  <TableCell>#</TableCell>
                  <TableCell>{t("viewsingleCouponCustomer")}</TableCell>
                  <TableCell>{t("email")}</TableCell>
                  <TableCell>{t("viewsingleCouponOrderId")}</TableCell>
                  <TableCell>{t("viewsingleCouponDiscountReceived")}</TableCell>
                  <TableCell>{t("viewsingleCouponUsedDate")}</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {usage.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box sx={{ py: 5 }}>
                        <ReceiptLongOutlinedIcon
                          sx={{ fontSize: 45, color: "#9ca3af" }}
                        />

                        <Typography fontWeight={700} sx={{ mt: 1 }}>
                          {t("viewsingleCouponNoUsageHistory")}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          {t("viewsingleCouponNotUsedYet")}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  usage
                    .slice(
                      page * rowperpage,
                      page * rowperpage + rowperpage
                    )
                    .map((item, index) => (
                      <TableRow hover key={item._id || index}>
                        <TableCell>
                          {page * rowperpage + index + 1}
                        </TableCell>

                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                bgcolor: "#eef2ff",
                                color: "#4f46e5",
                              }}
                            >
                              <PersonOutlineIcon fontSize="small" />
                            </Avatar>

                            <Typography fontWeight={700}>
                              {getusername(item)}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>{getuseremail(item)}</TableCell>

                        <TableCell>
                          <Typography fontWeight={600}>
                            {getorderid(item)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={800} color="#059669">
                            {formatcurrency(item.discountAmount)}
                          </Typography>
                        </TableCell>

                        <TableCell>{formatdate(item.usedAt)}</TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {usage.length > 0 && (
            <TablePagination
              component="div"
              count={usage.length}
              page={page}
              onPageChange={handlepagechange}
              rowsPerPage={rowperpage}
              onRowsPerPageChange={handlerowchange}
              rowsPerPageOptions={[5, 10, 25]}
              labelRowsPerPage={t("rowsPerPage")}
            />
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}