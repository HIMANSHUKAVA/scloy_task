
import React, { useCallback, useEffect, useState } from "react";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";

import PaymentsIcon from "@mui/icons-material/Payments";
import SearchIcon from "@mui/icons-material/Search";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

export default function ViewSellarPayment() {
  const { t, i18n } = useTranslation();

  const locale = i18n.language?.startsWith("hi")
    ? "hi-IN"
    : i18n.language?.startsWith("gu")
      ? "gu-IN"
      : "en-IN";

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}`;

  const [wholsellardetail, setwholsellardetail] = useState([]);
  const [selectedWholesaler, setSelectedWholesaler] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setloading] = useState(true);
  const [fetchingOrders, setFetchingOrders] = useState(false);

  const navigate = useNavigate();

  // =====================================
  // FETCH WHOLESALER DATA
  // =====================================

  const fetchdata = useCallback(async () => {
    try {
      setloading(true);

      const res = await api.get("/sellar/viewsellar");

      setwholsellardetail(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      setwholsellardetail([]);

      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setloading(false);
    }
  }, []);

  useEffect(() => {
    fetchdata();
  }, [fetchdata]);

  // =====================================
  // FETCH PENDING ORDERS
  // =====================================

  const fetchPendingOrders = async () => {
    if (!selectedWholesaler) {
      return Swal.fire({
        icon: "warning",
        title: t("viewSellerPaymentSelectWholesaler"),
        text: t("viewSellerPaymentSelectWholesalerFirst"),
        confirmButtonColor: "#4F46E5",
      });
    }

    try {
      setFetchingOrders(true);

      const res = await api.get(
        `/sellarpayment/admin/fetchdeta/${selectedWholesaler}`,
      );

      setOrders(
        Array.isArray(res.data.data?.orders) ? res.data.data.orders : [],
      );
    } catch (error) {
      setOrders([]);

      Swal.fire({
        icon: "error",
        title: t("viewSellerPaymentFetchFailed"),
        text:
          error.response?.data?.message ||
          t("viewSellerPaymentUnableToFetch"),
        confirmButtonColor: "#3730A3",
      });
    } finally {
      setFetchingOrders(false);
    }
  };

  // =====================================
  // PAYMENT STATUS LABEL
  // =====================================

  const getPaymentStatusLabel = (value) => {
    const statusLabels = {
      "Partially Paid": "viewSellerPaymentPartiallyPaid",
      Unpaid: "viewSellerPaymentUnpaid",
      Paid: "viewSellerPaymentPaid",
    };

    return statusLabels[value] ? t(statusLabels[value]) : value || t("notAvailable");
  };

  // =====================================
  // SUMMARY CALCULATIONS
  // =====================================

  const totalOutstanding = orders.reduce(
    (sum, order) => sum + Number(order.Remaining_Amount || 0),
    0,
  );

  const totalAlreadyPaid = orders.reduce(
    (sum, order) => sum + Number(order.Total_Paid || 0),
    0,
  );

  // =====================================
  // UI
  // =====================================

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          bgcolor: "#F8FAFC",
          minHeight: "100vh",
        }}
      >
        <PageHeader
          title={t("viewSellerPaymentTitle")}
          subtitle={t("viewSellerPaymentSubtitle")}
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("purchaseOrder"),
              path: "/admin/viewpurchaseorder",
            },
            { label: t("viewSellerPaymentBreadcrumb") },
          ]}
        />

        {/* WHOLESALER SELECTION */}

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
          }}
        >
          <Grid container spacing={2} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <FormControl fullWidth size="small" disabled={loading}>
                <InputLabel>{t("selectWholesaler")}</InputLabel>

                <Select
                  value={selectedWholesaler}
                  label={t("selectWholesaler")}
                  onChange={(e) => {
                    setSelectedWholesaler(e.target.value);
                    setOrders([]);
                  }}
                >
                  {wholsellardetail.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.Wholesaler_Name} - {item.Company_Name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={fetchPendingOrders}
                disabled={fetchingOrders || loading}
                startIcon={
                  fetchingOrders ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <SearchIcon />
                  )
                }
                sx={{
                  py: 1.1,
                  bgcolor: "#4F46E5",
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "#3730A3",
                  },
                }}
              >
                {fetchingOrders
                  ? t("viewSellerPaymentFetching")
                  : t("viewSellerPaymentFetchPendingOrders")}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mt: 3 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      {t("viewSellerPaymentPendingOrders")}
                    </Typography>

                    <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
                      {orders.length}
                    </Typography>
                  </Box>

                  <ReceiptLongIcon sx={{ fontSize: 35, color: "#4F46E5" }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      {t("viewSellerPaymentTotalOutstanding")}
                    </Typography>

                    <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                      {formatCurrency(totalOutstanding)}
                    </Typography>
                  </Box>

                  <AccountBalanceWalletIcon
                    sx={{ fontSize: 35, color: "#D97706" }}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      {t("viewSellerPaymentTotalAlreadyPaid")}
                    </Typography>

                    <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                      {formatCurrency(totalAlreadyPaid)}
                    </Typography>
                  </Box>

                  <PaymentsIcon sx={{ fontSize: 35, color: "#16A34A" }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* PENDING PURCHASE ORDERS */}

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 2.5,
              borderBottom: "1px solid #E2E8F0",
            }}
          >
            <Typography fontWeight={700} color="#1E293B">
              {t("viewSellerPaymentPendingPurchaseOrders")}
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {t("viewSellerPaymentPendingPurchaseOrdersSubtitle")}
            </Typography>
          </Box>

          {fetchingOrders ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <CircularProgress />

              <Typography sx={{ mt: 2 }} color="text.secondary">
                {t("viewSellerPaymentFetchingPurchaseOrders")}
              </Typography>
            </Box>
          ) : orders.length === 0 ? (
            <Box sx={{ py: 7, textAlign: "center" }}>
              <AccountBalanceWalletIcon
                sx={{ fontSize: 45, color: "#94A3B8" }}
              />

              <Typography fontWeight={600} sx={{ mt: 1 }}>
                {t("viewSellerPaymentNoPendingOrders")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("viewSellerPaymentSelectWholesalerToFetch")}
              </Typography>
            </Box>
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 750 }}>
                <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("viewSellerPaymentPoNumber")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("grandTotal")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("viewSellerPaymentTotalPaid")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("viewSellerPaymentRemaining")}
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      {t("paymentStatus")}
                    </TableCell>

                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                      {t("action")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order._id} hover>
                      <TableCell>
                        <Typography fontWeight={600} color="#334155">
                          {order.PO_Number || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>{formatCurrency(order.Grand_Total)}</TableCell>

                      <TableCell>{formatCurrency(order.Total_Paid)}</TableCell>

                      <TableCell>
                        <Typography fontWeight={700} color="#D97706">
                          {formatCurrency(order.Remaining_Amount)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={getPaymentStatusLabel(order.Payment_Status)}
                          size="small"
                          color={
                            order.Payment_Status === "Partially Paid"
                              ? "warning"
                              : "default"
                          }
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        {Number(order.Remaining_Amount || 0) > 0 ? (
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<PaymentsIcon />}
                            onClick={() =>
                              navigate(
                                `/admin/createpaymentorder/${order._id}`,
                                {
                                  state: { from: "suplier wise payment" },
                                },
                              )
                            }
                            sx={{
                              textTransform: "none",
                              borderRadius: 2,
                              bgcolor: "#4F46E5",
                              "&:hover": {
                                bgcolor: "#3730A3",
                              },
                            }}
                          >
                            {t("viewSellerPaymentPayNow")}
                          </Button>
                        ) : (
                          <Chip
                            label={t("viewSellerPaymentPaid")}
                            color="success"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
