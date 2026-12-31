
import api from "../axiosInstance";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PercentIcon from "@mui/icons-material/Percent";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupported";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircle";
import StorefrontOutlinedIcon from "@mui/icons-material/Storefront";

import AdminDrawer from "./AdminDrawer";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Singleview() {
  const { t, i18n } = useTranslation();

  const [product, setProduct] = useState({});
  const [payment, setPayment] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const api_url = import.meta.env.VITE_API_URL;
  const isFromOrder = location.state?.from === "order";

  const dateLocale =
    i18n.language?.startsWith("hi")
      ? "hi-IN"
      : i18n.language?.startsWith("gu")
        ? "gu-IN"
        : "en-IN";

  // Fetch Product / Order Details
  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      if (isFromOrder) {
        const res = await api.get(`/order/admin/single-order/${id}`);

        setProduct(res.data.deta || {});
        setPayment(res.data.payment || {});
      } else {
        const res = await api.get(
          `/view/product/admin/single-product/${id}`,
        );

        setProduct(res.data.data || {});
        setPayment({});
      }
    } catch (er) {
      setError(true);

      if (er.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setLoading(false);
    }
  }, [id, isFromOrder]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Order Product Snapshot
  const orderProducts = product.products || [];

  // Display Values
  const firstOrderProduct = orderProducts[0] || {};

  const displayName = isFromOrder
    ? firstOrderProduct.name
    : product.productName;

  const imagePath = isFromOrder
    ? firstOrderProduct.image
    : product.productImage;

  const imageUrl = imagePath
    ? imagePath.startsWith("http")
      ? imagePath
      : `${api_url.replace(/\/$/, "")}/${imagePath.replace(/^\/+/, "")}`
    : "";

  // Stock Status (Product Mode Only)
  const stock = Number(product.stock || 0);

  const stockStatus =
    stock <= 0
      ? t("outOfStock")
      : stock <= 5
        ? t("lowStock")
        : t("inStock");

  const stockColor =
    stock <= 0 ? "error" : stock <= 5 ? "warning" : "success";

  // Copy SKU
  const handleCopy = async () => {
    if (!product.sku) return;

    try {
      await navigator.clipboard.writeText(product.sku);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: t("skuCopied"),
        showConfirmButton: false,
        timer: 1500,
      });
    } catch {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: t("unableToCopySku"),
        showConfirmButton: false,
        timer: 1500,
      });
    }
  };

  // Detail Item
  const DetailItem = ({ label, value }) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        justifyContent: "space-between",
        gap: 1,
        py: 1.8,
        borderBottom: "1px solid #edf0f5",
      }}
    >
      <Typography variant="body2" color="#64748b" fontWeight={500}>
        {label}
      </Typography>

      <Typography
        variant="body2"
        color="#172554"
        fontWeight={600}
        sx={{
          textAlign: { xs: "left", sm: "right" },
          wordBreak: "break-word",
          whiteSpace: "pre-wrap",
        }}
      >
        {value !== undefined && value !== null && value !== ""
          ? value
          : "—"}
      </Typography>
    </Box>
  );

  // Overview Card
  const OverviewCard = ({ title, value, subtitle, icon, color, bg }) => (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        border: "1px solid #e8edf5",
        borderRadius: 3,
        height: "100%",
        transition: "0.25s",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 8px 25px rgba(15,23,42,0.06)",
        },
      }}
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <Typography variant="body2" color="text.secondary" fontWeight={500}>
            {title}
          </Typography>

          <Typography
            variant="h5"
            fontWeight={800}
            color="#172554"
            sx={{ mt: 1 }}
          >
            {value}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>

        <Avatar
          sx={{
            bgcolor: bg,
            color,
            width: 48,
            height: 48,
            borderRadius: 2.5,
          }}
        >
          {icon}
        </Avatar>
      </Stack>
    </Paper>
  );

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f4f6fb",
          px: { xs: 2, sm: 3, md: 4 },
          py: 4,
        }}
      >
        {loading ? (
          <Box
            sx={{
              minHeight: "75vh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : error ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              borderRadius: 3,
            }}
          >
            <Typography variant="h5" fontWeight={700}>
              {isFromOrder ? t("orderNotFound") : t("productNotFound")}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {t("unableToFetchDetails")}
            </Typography>

            <Button
              variant="contained"
              sx={{ mt: 3 }}
              onClick={() => navigate(-1)}
            >
              {t("goBack")}
            </Button>
          </Paper>
        ) : (
          <>
            <PageHeader
              title={isFromOrder ? t("orderDetails") : t("productDetails")}
              subtitle={
                isFromOrder
                  ? t("viewSavedOrderPaymentInformation")
                  : t("viewProductInformation")
              }
              backPath={
                isFromOrder ? "/admin/vieworder" : "/admin/view-product"
              }
              breadcrumbs={
                isFromOrder
                  ? [
                      { label: t("dashboard"), path: "/admin/home" },
                      { label: t("orders"), path: "/admin/vieworder" },
                      { label: t("orderDetails") },
                    ]
                  : [
                      { label: t("dashboard"), path: "/admin/home" },
                      { label: t("products"), path: "/admin/view-product" },
                      { label: t("productDetails") },
                    ]
              }
            />

            {/* Page Heading */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                mb: 4,
              }}
            >
              <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                <Avatar
                  sx={{
                    width: 54,
                    height: 54,
                    bgcolor: "#e0e7ff",
                    color: "#4f46e5",
                    borderRadius: 3,
                  }}
                >
                  <ShoppingBagIcon fontSize="large" />
                </Avatar>

                <Box>
                  <Typography variant="h4" fontWeight={800} color="#172554">
                    {isFromOrder
                      ? t("orderOverview")
                      : t("productOverview")}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    {isFromOrder
                      ? `${t("orderNumber")}: ${product.orderNumber || "—"}`
                      : t("completeProductInventoryDetails")}
                  </Typography>
                </Box>
              </Stack>
            </Stack>

            {/* Overview Cards */}
            <Grid container spacing={2.5} sx={{ mb: 3 }}>
              {isFromOrder ? (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title={t("orderSubtotal")}
                      value={formatCurrency(payment.Subtotal)}
                      subtitle={t("savedOrderSubtotal")}
                      icon={<CurrencyRupeeIcon />}
                      color="#4f46e5"
                      bg="#eef2ff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title={t("taxAmount")}
                      value={formatCurrency(payment.Tax_Amount)}
                      subtitle={`${payment.Tax ?? 0}% ${t("tax")}`}
                      icon={<PercentIcon />}
                      color="#d97706"
                      bg="#fffbeb"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title={t("grandTotal")}
                      value={formatCurrency(payment.Grand_Total)}
                      subtitle={t("totalPayableAmount")}
                      icon={<CurrencyRupeeIcon />}
                      color="#0891b2"
                      bg="#ecfeff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title={t("paymentStatus")}
                      value={payment.Payment_Status || "—"}
                      subtitle={t("paymentInformation")}
                      icon={<CheckCircleOutlineIcon />}
                      color="#16a34a"
                      bg="#f0fdf4"
                    />
                  </Grid>
                </>
              ) : (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <OverviewCard
                      title={t("productPrice")}
                      value={formatCurrency(product.price)}
                      subtitle={t("currentSellingPrice")}
                      icon={<CurrencyRupeeIcon />}
                      color="#4f46e5"
                      bg="#eef2ff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <OverviewCard
                      title={t("availableStock")}
                      value={stock}
                      subtitle={stockStatus}
                      icon={<Inventory2OutlinedIcon />}
                      color="#0891b2"
                      bg="#ecfeff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <OverviewCard
                      title={t("productTax")}
                      value={`${product.tax ?? 0}%`}
                      subtitle={t("applicableTaxRate")}
                      icon={<PercentIcon />}
                      color="#d97706"
                      bg="#fffbeb"
                    />
                  </Grid>
                </>
              )}
            </Grid>

            {/* Main Layout */}
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* Left Column */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #e8edf5",
                    borderRadius: 3,
                    overflow: "hidden",
                    mb: 3,
                    mt: 4,
                  }}
                >
                  <Box sx={{ p: 3 }}>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ mb: 1, alignItems: "center" }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: "#eef2ff",
                          color: "#4f46e5",
                          width: 40,
                          height: 40,
                        }}
                      >
                        <CategoryOutlinedIcon />
                      </Avatar>

                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight={800}
                          color="#172554"
                        >
                          {isFromOrder
                            ? t("orderInformation")
                            : t("generalInformation")}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {isFromOrder
                            ? t("savedOrderDetailsPriceSnapshot")
                            : t("basicProductIdentificationDetails")}
                        </Typography>
                      </Box>
                    </Stack>

                    <Divider sx={{ my: 2.5 }} />

                    {isFromOrder ? (
                      <>
                        <Typography
                          fontWeight={700}
                          color="#334155"
                          sx={{ mb: 1 }}
                        >
                          {t("orderDetails")}
                        </Typography>

                        <DetailItem
                          label={t("orderNumber")}
                          value={product.orderNumber}
                        />

                        <DetailItem
                          label={t("orderId")}
                          value={product._id}
                        />

                        <DetailItem
                          label={t("orderStatus")}
                          value={product.orderStatus}
                        />

                        <DetailItem
                          label={t("orderDate")}
                          value={
                            product.createdAt
                              ? new Date(product.createdAt).toLocaleString(
                                  dateLocale,
                                )
                              : "—"
                          }
                        />

                        <Divider sx={{ my: 3 }} />

                        <Typography
                          fontWeight={700}
                          color="#334155"
                          sx={{ mb: 1 }}
                        >
                          {t("orderedProducts")}
                        </Typography>

                        {orderProducts.map((item, index) => (
                          <Box
                            key={item._id || index}
                            sx={{
                              mb: 2,
                              p: 2,
                              bgcolor: "#f8faff",
                              border: "1px solid #e0e7ff",
                              borderRadius: 2,
                            }}
                          >
                            <Typography fontWeight={700} color="#172554">
                              {item.name || t("product")}
                            </Typography>

                            <DetailItem
                              label={t("productId")}
                              value={item.productId}
                            />

                            <DetailItem
                              label={t("priceAtOrderTime")}
                              value={formatCurrency(item.price)}
                            />

                            <DetailItem
                              label={t("orderedQuantity")}
                              value={item.quantity}
                            />

                            <DetailItem
                              label={t("productTotal")}
                              value={formatCurrency(item.total)}
                            />
                          </Box>
                        ))}
                      </>
                    ) : (
                      <>
                        {/* SKU */}
                        <Box
                          sx={{
                            p: 2,
                            bgcolor: "#f8faff",
                            border: "1px solid #e0e7ff",
                            borderRadius: 2,
                            mb: 3,
                          }}
                        >
                          <Stack
                            direction="row"
                            sx={{
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                fontWeight={700}
                              >
                                {t("productSku").toUpperCase()}
                              </Typography>

                              <Typography
                                variant="h6"
                                fontWeight={800}
                                color="#3730a3"
                                letterSpacing={1.5}
                                sx={{ mt: 0.5 }}
                              >
                                {product.sku || "N/A"}
                              </Typography>
                            </Box>

                            <Tooltip title={t("copySku")}>
                              <IconButton
                                onClick={handleCopy}
                                sx={{
                                  bgcolor: "#e0e7ff",
                                  color: "#4f46e5",
                                  borderRadius: 2,
                                }}
                              >
                                <ContentCopyIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>

                        <Grid container spacing={3}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography
                              fontWeight={700}
                              color="#334155"
                              sx={{ mb: 1 }}
                            >
                              {t("productDetails")}
                            </Typography>

                            <DetailItem
                              label={t("productName")}
                              value={product.productName}
                            />

                            <DetailItem
                              label={t("category")}
                              value={product.category}
                            />

                            <DetailItem
                              label={t("subCategory")}
                              value={product.subCategory}
                            />

                            <DetailItem
                              label={t("brand")}
                              value={product.brand}
                            />

                            <DetailItem
                              label={t("unit")}
                              value={product.unit}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography
                              fontWeight={700}
                              color="#334155"
                              sx={{ mb: 1 }}
                            >
                              {t("inventoryAndPricing")}
                            </Typography>

                            <DetailItem
                              label={t("minimumQuantity")}
                              value={product.minQty}
                            />

                            <DetailItem
                              label={t("availableStock")}
                              value={product.stock}
                            />

                            <DetailItem
                              label={t("price")}
                              value={
                                product.price != null
                                  ? formatCurrency(product.price)
                                  : "—"
                              }
                            />

                            <DetailItem
                              label={t("tax")}
                              value={
                                product.tax != null
                                  ? `${product.tax}%`
                                  : "—"
                              }
                            />

                            <DetailItem
                              label={t("discountType")}
                              value={product.discountType}
                            />
                          </Grid>
                        </Grid>
                      </>
                    )}
                  </Box>
                </Paper>

                {/* Description / Payment Information */}
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #e8edf5",
                    borderRadius: 3,
                    p: 3,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ mb: 2, alignItems: "center" }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: "#f0fdf4",
                        color: "#16a34a",
                      }}
                    >
                      <DescriptionOutlinedIcon />
                    </Avatar>

                    <Box>
                      <Typography variant="h6" fontWeight={800} color="#172554">
                        {isFromOrder
                          ? t("paymentInformation")
                          : t("productDescription")}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {isFromOrder
                          ? t("paymentDetailsAssociatedWithOrder")
                          : t("additionalProductInformation")}
                      </Typography>
                    </Box>
                  </Stack>

                  <Divider sx={{ mb: 2 }} />

                  {isFromOrder ? (
                    <>
                      <DetailItem
                        label={t("paymentStatus")}
                        value={payment.Payment_Status}
                      />

                      <DetailItem
                        label={t("paymentSubtotal")}
                        value={formatCurrency(payment.Subtotal)}
                      />

                      <DetailItem
                        label={t("taxRate")}
                        value={`${payment.Tax ?? 0}%`}
                      />

                      <DetailItem
                        label={t("taxAmount")}
                        value={formatCurrency(payment.Tax_Amount)}
                      />

                      <DetailItem
                        label={t("grandTotal")}
                        value={formatCurrency(payment.Grand_Total)}
                      />

                      <DetailItem
                        label={t("transactionId")}
                        value={payment.Transaction_ID}
                      />

                      <DetailItem
                        label={t("paymentDate")}
                        value={
                          payment.Payment_Date
                            ? new Date(payment.Payment_Date).toLocaleString(
                                dateLocale,
                              )
                            : "—"
                        }
                      />

                      <DetailItem
                        label={t("paymentRecordId")}
                        value={payment._id}
                      />

                      {payment.Failure_Reason && (
                        <DetailItem
                          label={t("failureReason")}
                          value={payment.Failure_Reason}
                        />
                      )}
                    </>
                  ) : (
                    <Typography
                      variant="body2"
                      color="#475569"
                      sx={{
                        lineHeight: 1.9,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {product.description || t("noDescriptionAvailable")}
                    </Typography>
                  )}
                </Paper>
              </Grid>

              {/* Right Column */}
              <Grid size={{ xs: 12, md: 4 }}>
                {/* Product Image */}
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #e8edf5",
                    borderRadius: 3,
                    overflow: "hidden",
                    mb: 3,
                    mt: 4,
                  }}
                >
                  <Box sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={800} color="#172554">
                      {isFromOrder
                        ? t("orderedProductImage")
                        : t("productImage")}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      {t("productVisualPreview")}
                    </Typography>

                    <Box
                      sx={{
                        mt: 2.5,
                        height: 280,
                        bgcolor: "#f8fafc",
                        border: "1px solid #edf0f5",
                        borderRadius: 3,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      {imageUrl ? (
                        <Box
                          component="img"
                          src={imageUrl}
                          alt={displayName || t("product")}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            p: 2,
                          }}
                        />
                      ) : (
                        <Stack
                          sx={{ alignItems: "center" }}
                          spacing={1}
                          color="#94a3b8"
                        >
                          <ImageNotSupportedOutlinedIcon
                            sx={{ fontSize: 55 }}
                          />

                          <Typography variant="body2">
                            {t("noProductImage")}
                          </Typography>
                        </Stack>
                      )}
                    </Box>

                    <Typography fontWeight={700} color="#172554" sx={{ mt: 2 }}>
                      {displayName || t("product")}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mt: 0.5,
                        wordBreak: "break-all",
                      }}
                    >
                      {imagePath
                        ? String(imagePath).split("/").pop()
                        : t("noImageUploaded")}
                    </Typography>
                  </Box>
                </Paper>

                {/* Order Summary / Stock Information */}
                {isFromOrder ? (
                  <Paper
                    elevation={0}
                    sx={{
                      border: "1px solid #e8edf5",
                      borderRadius: 3,
                      p: 3,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ mb: 2, alignItems: "center" }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: "#eef2ff",
                          color: "#4f46e5",
                        }}
                      >
                        <StorefrontOutlinedIcon />
                      </Avatar>

                      <Typography variant="h6" fontWeight={800} color="#172554">
                        {t("orderSummary")}
                      </Typography>
                    </Stack>

                    <Divider sx={{ mb: 2.5 }} />

                    <DetailItem
                      label={t("totalProducts")}
                      value={orderProducts.length}
                    />

                    <DetailItem
                      label={t("totalQuantity")}
                      value={orderProducts.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0,
                      )}
                    />

                    <DetailItem
                      label={t("orderStatus")}
                      value={product.orderStatus}
                    />

                    <DetailItem
                      label={t("paymentStatus")}
                      value={payment.Payment_Status}
                    />

                    <Divider sx={{ my: 2.5 }} />

                    <DetailItem
                      label={t("subtotal")}
                      value={formatCurrency(payment.Subtotal)}
                    />

                    <DetailItem
                      label={t("tax")}
                      value={formatCurrency(payment.Tax_Amount)}
                    />

                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "#f0fdf4",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="#166534"
                        fontWeight={600}
                      >
                        {t("grandTotal")}
                      </Typography>

                      <Typography
                        variant="h5"
                        color="#166534"
                        fontWeight={800}
                        sx={{ mt: 0.5 }}
                      >
                        {formatCurrency(payment.Grand_Total)}
                      </Typography>
                    </Box>
                  </Paper>
                ) : (
                  <Paper
                    elevation={0}
                    sx={{
                      border: "1px solid #e8edf5",
                      borderRadius: 3,
                      p: 3,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.5}
                      sx={{ mb: 2, alignItems: "center" }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: "#eef2ff",
                          color: "#4f46e5",
                        }}
                      >
                        <StorefrontOutlinedIcon />
                      </Avatar>

                      <Typography variant="h6" fontWeight={800} color="#172554">
                        {t("stockOverview")}
                      </Typography>
                    </Stack>

                    <Divider sx={{ mb: 2.5 }} />

                    <Typography variant="body2" color="text.secondary">
                      {t("currentAvailability")}
                    </Typography>

                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        mt: 1,
                      }}
                    >
                      <Typography variant="h4" fontWeight={800} color="#172554">
                        {stock}
                      </Typography>

                      <Chip
                        label={stockStatus}
                        color={stockColor}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Stack>

                    <Divider sx={{ my: 2.5 }} />

                    <DetailItem
                      label={t("minimumQuantity")}
                      value={product.minQty ?? "—"}
                    />

                    <DetailItem
                      label={t("currentStock")}
                      value={stock}
                    />

                    <DetailItem
                      label={t("productStatus")}
                      value={product.status || "—"}
                    />

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mt: 2,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: "#f0fdf4",
                      }}
                    >
                      <CheckCircleOutlineIcon
                        sx={{ color: "#16a34a", fontSize: 19 }}
                      />

                      <Typography
                        variant="caption"
                        color="#166534"
                        fontWeight={600}
                      >
                        {t("inventoryInformationUpdated")}
                      </Typography>
                    </Box>
                  </Paper>
                )}
              </Grid>
            </Grid>
          </>
        )}
      </Box>
    </AdminDrawer>
  );
}
