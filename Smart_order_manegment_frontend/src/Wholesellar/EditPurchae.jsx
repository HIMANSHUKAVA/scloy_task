
import api from "../axiosInstance";
import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import AdminDrawer from "../Admin/AdminDrawer";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import CircularProgress from "@mui/material/CircularProgress";

import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

export default function EditPurchae() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setorder] = useState(null);
  const [loading, setloading] = useState(true);
  const [saving, setsaving] = useState(false);

  const locale =
    i18n.language === "hi"
      ? "hi-IN"
      : i18n.language === "gu"
        ? "gu-IN"
        : "en-IN";

  const fetchPurchaseOrder = useCallback(async () => {
    setloading(true);

    try {
      const res = await api.get(`/purchase/viewpurchaseorder/${id}`);
      setorder(res.data.data);
    } catch (er) {
      setorder(null);
    } finally {
      setloading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPurchaseOrder();
  }, [fetchPurchaseOrder]);

  const handleQuantityChange = (index, value) => {
    setorder((prev) => ({
      ...prev,
      Products: prev.Products.map((item, i) =>
        i === index
          ? {
              ...item,
              Quantity: value,
            }
          : item
      ),
    }));
  };

  const subtotal =
    order?.Products?.reduce(
      (sum, item) =>
        sum + Number(item.Purchase_Price || 0) * Number(item.Quantity || 0),
      0
    ) || 0;

  const tax = Number(order?.Tax || 0);
  const taxAmount = (subtotal * tax) / 100;
  const grandTotal = subtotal + taxAmount;

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString(locale)
      : "-";
  };

  const formatPrice = (value) => {
    return Number(value || 0).toLocaleString(locale);
  };

  const handleUpdate = async () => {
    const result = await Swal.fire({
      title: t("editPurchaseConfirmTitle"),
      text: t("editPurchaseConfirmMessage"),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("yesUpdate"),
      cancelButtonText: t("cancel"),
      confirmButtonColor: "#6254e8",
      cancelButtonColor: "#d33",
    });

    if (!result.isConfirmed) return;

    try {
      setsaving(true);

      const data = {
        Products: order.Products.map((item) => ({
          Product_ID: item.Product_ID,
          Quantity: Number(item.Quantity),
        })),
      };

      const res = await api.put(`/purchase/updatequantity/${id}`, data);

      await Swal.fire({
        title: t("editPurchaseUpdatedTitle"),
        text: res.data.message || t("editPurchaseUpdatedMessage"),
        icon: "success",
        confirmButtonColor: "#6254e8",
      }).then(() => {
        navigate("/admin/home");
      });

      await fetchPurchaseOrder();
    } catch (error) {
      Swal.fire({
        title: t("updateFailed"),
        text:
          error.response?.data?.message ||
          error.message ||
          t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#6254e8",
      });
    } finally {
      setsaving(false);
    }
  };

  if (loading) {
    return (
      <AdminDrawer>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 10,
          }}
        >
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>
            {t("editPurchaseLoading")}
          </Typography>
        </Box>
      </AdminDrawer>
    );
  }

  if (!order) {
    return (
      <AdminDrawer>
        <Typography sx={{ p: 3 }}>
          {t("editPurchaseNotFound")}
        </Typography>
      </AdminDrawer>
    );
  }

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f7f8fc",
          minHeight: "100vh",
        }}
      >
        <PageHeader
          title={t("editPurchasePageTitle")}
          subtitle={t("editPurchasePageSubtitle")}
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("purchaseOrder"),
              path: "/admin/viewpurchaseorder",
            },
            { label: t("editPurchaseBreadcrumb") },
          ]}
        />

        {/* HEADER */}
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
            <Typography variant="h5" fontWeight={700} color="#20243a">
              {t("editPurchasePageTitle")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {t("editPurchaseHeaderSubtitle")}
            </Typography>
          </Box>

          <Chip
            label={order.Status}
            color="primary"
            variant="outlined"
          />
        </Stack>

        {/* PO DETAILS */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: "1px solid #e8eaf0",
            mb: 3,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              mb: 3,
            }}
          >
            <ReceiptLongOutlinedIcon color="primary" />

            <Typography fontWeight={700} fontSize={17}>
              {t("editPurchaseOrderDetails")}
            </Typography>
          </Stack>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                {t("editPurchasePoNumber")}
              </Typography>

              <Typography fontWeight={600} sx={{ mt: 0.5 }}>
                {order.PO_Number}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                {t("supplier")}
              </Typography>

              <Typography fontWeight={600} sx={{ mt: 0.5 }}>
                {order.Wholesaler_ID?.Wholesaler_Name ||
                  t("supplier")}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                {t("orderDate")}
              </Typography>

              <Typography fontWeight={600} sx={{ mt: 0.5 }}>
                {formatDate(order.Order_Date)}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Typography color="text.secondary" fontSize={13}>
                {t("expectedDeliveryDate")}
              </Typography>

              <Typography fontWeight={600} sx={{ mt: 0.5 }}>
                {formatDate(order.Expected_Delivery_Date)}
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* PRODUCTS */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 3,
            border: "1px solid #e8eaf0",
            mb: 3,
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              mb: 3,
            }}
          >
            <Inventory2OutlinedIcon color="primary" />

            <Typography fontWeight={700} fontSize={17}>
              {t("editPurchaseOrderedProducts")}
            </Typography>
          </Stack>

          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f7f8fc" }}>
                  <TableCell>
                    <b>{t("productName")}</b>
                  </TableCell>

                  <TableCell>
                    <b>{t("editPurchasePurchasePrice")}</b>
                  </TableCell>

                  <TableCell>
                    <b>{t("quantity")}</b>
                  </TableCell>

                  <TableCell>
                    <b>{t("total")}</b>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {order.Products?.map((item, index) => (
                  <TableRow key={item._id || index}>
                    <TableCell>
                      <Typography fontWeight={600}>
                        {item.Product_Name}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      ₹{formatPrice(item.Purchase_Price)}
                    </TableCell>

                    <TableCell>
                      <TextField
                        type="number"
                        size="small"
                        value={item.Quantity}
                        onChange={(e) =>
                          handleQuantityChange(index, e.target.value)
                        }
                        slotProps={{
                          htmlInput: {
                            min: 1,
                            step: 1,
                          },
                        }}
                        sx={{ width: 110 }}
                      />
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={600}>
                        ₹
                        {formatPrice(
                          Number(item.Purchase_Price || 0) *
                            Number(item.Quantity || 0)
                        )}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>

        {/* SUMMARY */}
        <Grid container sx={{ justifyContent: "flex-end" }}>
          <Grid size={{ xs: 12, sm: 8, md: 5, lg: 4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border: "1px solid #e8eaf0",
              }}
            >
              <Typography fontWeight={700} fontSize={17} sx={{ mb: 2 }}>
                {t("editPurchaseOrderSummary")}
              </Typography>

              <Stack spacing={2}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography color="text.secondary">
                    {t("subtotal")}
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(subtotal)}
                  </Typography>
                </Stack>

                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography color="text.secondary">
                    {t("editPurchaseTax", { tax })}
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹{formatPrice(taxAmount)}
                  </Typography>
                </Stack>

                <Divider />

                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography fontWeight={700}>
                    {t("grandTotal")}
                  </Typography>

                  <Typography fontWeight={700} color="primary.main">
                    ₹{formatPrice(grandTotal)}
                  </Typography>
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        {/* ACTIONS */}
        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "flex-end",
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            {t("back")}
          </Button>

          <Button
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            onClick={handleUpdate}
            disabled={saving}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 4,
              py: 1.2,
              bgcolor: "#6254e8",
              "&:hover": {
                bgcolor: "#5142c5",
              },
            }}
          >
            {saving
              ? t("updating")
              : t("editPurchaseUpdateButton")}
          </Button>
        </Stack>
      </Box>
    </AdminDrawer>
  );
}
