import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Drawers1 from "../Component/Drawers1";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { useNavigate } from "react-router-dom";
import RateReviewIcon from "@mui/icons-material/RateReview";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutlined";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Grid from "@mui/material/Grid";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CachedIcon from "@mui/icons-material/Cached";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/Close";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PageHeader from "../ReuseComponent/PageHeader";
import TextField from "@mui/material/TextField";
import Rating from "@mui/material/Rating";
import DialogTitle from "@mui/material/DialogTitle";
import Autocomplete from "@mui/material/Autocomplete";

const api_url = import.meta.env.VITE_API_URL;

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const imagePath = image.startsWith("/") ? image : `/${image}`;

  const encodedPath = imagePath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");

  return `${api_url}${encodedPath}`;
};

export default function Myorder() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // ORDER STATES
  const [order, setorder] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // ADD PRODUCT STATES
  const [addProductDialog, setAddProductDialog] = useState(false);
  const [addProductOrder, setAddProductOrder] = useState(null);
  const [addProductId, setAddProductId] = useState("");
  const [addProductQuantity, setAddProductQuantity] = useState(1);
  const [addProductLoading, setAddProductLoading] = useState(false);

  // PRODUCT SELECTION STATES
  const [availableProducts, setAvailableProducts] = useState([]);
  const [selectedAddProduct, setSelectedAddProduct] = useState(null);
  const [productsLoading, setProductsLoading] = useState(false);

  // EDIT ORDER STATES
  const [editOrderDialog, setEditOrderDialog] = useState(false);
  const [editOrderData, setEditOrderData] = useState([]);
  const [editOrderId, setEditOrderId] = useState("");
  const [editOrderLoading, setEditOrderLoading] = useState(false);

  // REVIEW STATES
  const [review, setReview] = useState({
    rating: 0,
    reviewTitle: "",
    reviewDescription: "",
    loading: false,
  });

  const [reviewDialog, setReviewDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState(null);
  const [reviewedProducts, setReviewedProducts] = useState([]);

  const trackingSteps = [
    t("pending"),
    t("confirmed"),
    t("shipped"),
    t("outForDelivery"),
    t("delivered"),
  ];

  // GET MY REVIEWS
  const getMyReviews = async () => {
    try {
      const res = await api.get("/rating/myreviews");
      const reviews = res.data?.data?.reviews || [];

      const reviewedKeys = reviews.map((review) => {
        const orderId = review.orderId?._id || review.orderId;
        const productId = review.productId?._id || review.productId;
        return `${orderId}_${productId}`;
      });

      setReviewedProducts(reviewedKeys);
    } catch (error) {
      // Review fetch error
    }
  };

  // REVIEW INPUT HANDLER
  const handlupdaterating = (e, value) => {
    const { name } = e.target;

    setReview((prev) => ({
      ...prev,
      [name]: name === "rating" ? value : e.target.value,
    }));
  };

  // GET PRODUCT ID
  const getProductId = (product) => {
    return product?.productId?._id || product?.productId;
  };

  // CHECK REVIEWED PRODUCT
  const isProductReviewed = (item, product) => {
    const productId = getProductId(product);
    return reviewedProducts.includes(`${item._id}_${productId}`);
  };

  // OPEN REVIEW DIALOG
  const handleOpenReview = (item, product) => {
    setSelectedReviewOrder(item);
    setSelectedProduct(product);

    setReview({
      rating: 0,
      reviewTitle: "",
      reviewDescription: "",
      loading: false,
    });

    setReviewDialog(true);
  };

  // SUBMIT REVIEW
  const handleSubmitReview = async () => {
    if (
      !review.rating ||
      !review.reviewTitle.trim() ||
      !review.reviewDescription.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: t("allFieldsRequired"),
        text: t("reviewFieldsRequiredMessage"),
      });
      return;
    }

    const productId = getProductId(selectedProduct);

    if (!productId || !selectedReviewOrder?._id) {
      Swal.fire({
        icon: "error",
        title: t("invalidProduct"),
        text: t("productOrderInformationMissing"),
      });
      return;
    }

    setReview((prev) => ({ ...prev, loading: true }));

    try {
      const res = await api.post("/rating/add/rating", {
        orderId: selectedReviewOrder._id,
        productId,
        rating: review.rating,
        reviewTitle: review.reviewTitle.trim(),
        reviewDescription: review.reviewDescription.trim(),
      });

      setReviewedProducts((prev) => [
        ...prev,
        `${selectedReviewOrder._id}_${productId}`,
      ]);

      setReviewDialog(false);

      await Swal.fire({
        icon: "success",
        title: t("reviewSubmitted"),
        text: res.data.message || t("reviewSubmittedSuccess"),
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("reviewFailed"),
        text: error.response?.data?.message || t("unableSubmitReview"),
      });
    } finally {
      setReview((prev) => ({ ...prev, loading: false }));
    }
  };

  // FETCH ALL ORDERS
  const getOrders = async () => {
    setLoading(true);

    try {
      const res = await api.get("/order/user/orderview");

      setorder(
        Array.isArray(res.data.deta)
          ? res.data.deta
          : res.data.deta
            ? [res.data.deta]
            : [],
      );
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  // FETCH PRODUCTS FOR ADD PRODUCT DIALOG
  const getAvailableProducts = async () => {
    try {
      setProductsLoading(true);
      const res = await api.get("/view/product/user/getdeta");
      const products = Array.isArray(res.data?.data) ? res.data.data : [];
      setAvailableProducts(products);
    } catch (error) {
      setAvailableProducts([]);

      Swal.fire({
        icon: "error",
        title: t("productsNotFound"),
        text:
          error.response?.data?.message ||
          t("unableFetchAvailableProducts"),
      });
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
    getMyReviews();
  }, []);

  // PAYMENT STATUS
  const getPaymentStatus = (item) => {
    return item.payment?.Payment_Status || "Pending";
  };

  const getPaymentStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return {
          label: t("paid"),
          color: "success",
          bgcolor: "#ecfdf5",
          textColor: "#059669",
          border: "#a7f3d0",
        };

      case "failed":
        return {
          label: t("failed"),
          color: "error",
          bgcolor: "#fff1f2",
          textColor: "#dc2626",
          border: "#fecaca",
        };

      default:
        return {
          label: t("paymentPending"),
          color: "warning",
          bgcolor: "#fffbeb",
          textColor: "#d97706",
          border: "#fde68a",
        };
    }
  };

  // PAY NOW / RETRY PAYMENT
  const handlePayNow = (item) => {
    if (!item.payment?._id) {
      Swal.fire({
        icon: "error",
        title: t("paymentNotFound"),
        text: t("paymentDetailsUnavailable"),
      });
      return;
    }

    navigate(`/user/payment/${item._id}`, {
      state: { from: "myorder" },
    });
  };

  // ORDER COUNTS
  const totalOrders = order.length;

  const pendingOrders = order.filter((item) => {
    const paymentStatus = getPaymentStatus(item).toLowerCase();

    return (
      paymentStatus === "paid" &&
      [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "out for delivery",
      ].includes(item.orderStatus?.toLowerCase())
    );
  }).length;

  const deliveredOrders = order.filter(
    (item) => item.orderStatus?.toLowerCase() === "delivered",
  ).length;

  const cancelledOrders = order.filter(
    (item) => item.orderStatus?.toLowerCase() === "cancelled",
  ).length;

  // DOWNLOAD INVOICE
  const DownloadInvoice = async (orderId) => {
    try {
      const response = await api.get(`/pdf/user/${orderId}`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Invoice-${orderId}.pdf`;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("invoiceFailed"),
        text: error.response?.data?.message || t("unableGenerateInvoice"),
      });
    }
  };

  // STATUS INDEX
  const getStatusIndex = (status) => {
    const value = status?.toLowerCase();

    if (value === "pending") return 0;
    if (value === "confirmed" || value === "processing") return 1;
    if (value === "shipped") return 2;
    if (value === "out for delivery") return 3;
    if (value === "delivered") return 4;

    return -1;
  };

  const getStepHistory = (item, step) => {
    const statusMap = {
      [t("pending").toLowerCase()]: "pending",
      [t("confirmed").toLowerCase()]: "confirmed",
      [t("shipped").toLowerCase()]: "shipped",
      [t("outForDelivery").toLowerCase()]: "out for delivery",
      [t("delivered").toLowerCase()]: "delivered",
    };

    const originalStatus = statusMap[step.toLowerCase()] || step;

    return item.statusHistory?.find(
      (history) => history.status?.toLowerCase() === originalStatus,
    );
  };

  // ORDER STATUS COLORS
  const getStatusStyle = (status) => {
    const value = status?.toLowerCase();

    if (value === "cancelled") {
      return {
        bgcolor: "#fff1f2",
        color: "#dc2626",
        border: "#fecaca",
      };
    }

    if (value === "delivered") {
      return {
        bgcolor: "#ecfdf5",
        color: "#059669",
        border: "#a7f3d0",
      };
    }

    return {
      bgcolor: "#eef2ff",
      color: "#4f46e5",
      border: "#c7d2fe",
    };
  };

  // RETURN / REFUND
  const Handlrefund = (item) => {
    navigate(`/user/return-refund/${item._id}`, {
      state: { order: item },
    });
  };

  // CANCEL ORDER
  const handlcancelrequest = async (id) => {
    const result = await Swal.fire({
      title: t("cancelOrderQuestion"),
      text: t("cancellationReasonMessage"),
      input: "textarea",
      inputPlaceholder: t("cancellationReasonPlaceholder"),
      inputAttributes: {
        "aria-label": t("cancellationReason"),
      },
      showCancelButton: true,
      confirmButtonText: t("submitRequest"),
      cancelButtonText: t("goBack"),
      confirmButtonColor: "#dc2626",

      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return t("enterCancellationReason");
        }
      },
    });

    if (!result.isConfirmed) return;

    try {
      const res = await api.post(`/order/user/cancelrequest/${id}`, {
        reason: result.value.trim(),
      });

      await Swal.fire({
        title: t("requestSubmitted"),
        text: res.data.message || t("cancellationRequestSuccess"),
        icon: "success",
        confirmButtonColor: "#4f46e5",
      });

      getOrders();
    } catch (error) {
      Swal.fire({
        title: t("requestFailed"),
        text: error.response?.data?.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  // CHECK WHETHER ORDER CAN BE EDITED
  const canEditOrder = (item) => {
    const orderStatus = item.orderStatus?.toLowerCase();
    const paymentStatus = getPaymentStatus(item)?.toLowerCase();

    const cashfreeOrderId = String(
      item.payment?.Cashfree_Order_ID || "",
    ).trim();

    return (
      orderStatus === "pending" &&
      paymentStatus === "pending" &&
      !cashfreeOrderId
    );
  };

  // OPEN ADD PRODUCT DIALOG
  const handleOpenAddProduct = async (item) => {
    setAddProductOrder(item);
    setAddProductId("");
    setSelectedAddProduct(null);
    setAddProductQuantity(1);
    setAvailableProducts([]);
    setAddProductDialog(true);

    await getAvailableProducts();
  };

  // SELECT PRODUCT
  const handleSelectAddProduct = (event, product) => {
    setSelectedAddProduct(product);
    setAddProductId(product?._id || "");
    setAddProductQuantity(1);
  };

  // ADD PRODUCT API
  const handleAddProduct = async () => {
    if (!selectedAddProduct?._id || !addProductId) {
      Swal.fire(t("required"), t("pleaseSelectProduct"), "warning");
      return;
    }

    const quantity = Number(addProductQuantity);
    const availableStock = Number(selectedAddProduct.stock || 0);

    if (!Number.isInteger(quantity) || quantity < 1) {
      Swal.fire(
        t("invalidQuantity"),
        t("quantityAtLeastOne"),
        "warning",
      );
      return;
    }

    if (quantity > availableStock) {
      Swal.fire(
        t("insufficientStock"),
        t("onlyItemsAvailable", { count: availableStock }),
        "warning",
      );
      return;
    }

    try {
      setAddProductLoading(true);

      const res = await api.put(
        `/order/user/add-product/${addProductOrder._id}`,
        {
          products: [{ id: addProductId, quantity }],
        },
      );

      setAddProductDialog(false);

      await Swal.fire({
        icon: "success",
        title: t("productAdded"),
        text: res.data.message || t("productAddedSuccess"),
      });

      await getOrders();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("unableAddProduct"),
        text:
          error.response?.data?.message || t("addProductSomethingWrong"),
      });
    } finally {
      setAddProductLoading(false);
    }
  };

  // OPEN EDIT ORDER DIALOG
  const handleOpenEditOrder = (item) => {
    setEditOrderId(item._id);

    setEditOrderData(
      (item.products || []).map((product) => ({
        id: String(getProductId(product) || ""),
        name:
          product.name ||
          product.productId?.productName ||
          product.productId?.name ||
          "Product",
        quantity: Number(product.quantity || 1),
      })),
    );

    setEditOrderDialog(true);
  };

  // CHANGE PRODUCT QUANTITY
  const handleEditQuantity = (index, value) => {
    setEditOrderData((prev) =>
      prev.map((product, i) =>
        i === index ? { ...product, quantity: value } : product,
      ),
    );
  };

  // REMOVE PRODUCT FROM EDIT LIST
  const handleRemoveEditProduct = (index) => {
    setEditOrderData((prev) => prev.filter((_, i) => i !== index));
  };

  // EDIT ORDER API
  const handleEditOrder = async () => {
    if (editOrderData.length === 0) {
      Swal.fire({
        icon: "warning",
        title: t("noProducts"),
        text: t("orderMustContainProduct"),
      });
      return;
    }

    const invalidProduct = editOrderData.some(
      (product) =>
        !product.id ||
        !Number.isInteger(Number(product.quantity)) ||
        Number(product.quantity) < 1,
    );

    if (invalidProduct) {
      Swal.fire({
        icon: "warning",
        title: t("invalidQuantity"),
        text: t("allProductsValidQuantity"),
      });
      return;
    }

    try {
      setEditOrderLoading(true);

      const res = await api.put(`/order/user/edit-order/${editOrderId}`, {
        products: editOrderData.map((product) => ({
          id: product.id,
          quantity: Number(product.quantity),
        })),
      });

      setEditOrderDialog(false);

      await Swal.fire({
        icon: "success",
        title: t("orderUpdated"),
        text: res.data.message || t("orderUpdatedSuccess"),
      });

      await getOrders();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("unableUpdateOrder"),
        text:
          error.response?.data?.message || t("updateOrderSomethingWrong"),
      });
    } finally {
      setEditOrderLoading(false);
    }
  };

  // TRACKING TIMELINE
  const TrackingTimeline = ({ item, compact = false }) => {
    const activeStep = getStatusIndex(item.orderStatus);

    if (item.orderStatus?.toLowerCase() === "cancelled") {
      return (
        <Box
          sx={{
            p: 2,
            borderRadius: 2.5,
            bgcolor: "#fff1f2",
            border: "1px solid #fecdd3",
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mb: 1 }}
          >
            <CancelOutlinedIcon sx={{ color: "#dc2626" }} />
            <Typography sx={{ fontWeight: 800, color: "#dc2626" }}>
              {t("orderCancelled")}
            </Typography>
          </Stack>

          <Typography sx={{ fontSize: 13, color: "#991b1b" }}>
            {item.cancellation?.reason || t("orderCancelledMessage")}
          </Typography>
        </Box>
      );
    }

    return (
      <Box sx={{ mt: 1 }}>
        {trackingSteps.map((step, index) => {
          const completed = activeStep !== -1 && index <= activeStep;
          const current = index === activeStep;
          const history = getStepHistory(item, step);

          return (
            <Box
              key={step}
              sx={{
                display: "flex",
                gap: 2,
                minHeight: compact ? 58 : 70,
                position: "relative",
              }}
            >
              <Box
                sx={{
                  width: 31,
                  height: 31,
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  bgcolor: completed ? "#4f46e5" : "#fff",
                  border: completed ? "none" : "2px solid #cbd5e1",
                  color: "#fff",
                  zIndex: 1,
                  boxShadow: current
                    ? "0 0 0 5px rgba(79,70,229,0.12)"
                    : "none",
                }}
              >
                {completed && <CheckCircleIcon sx={{ fontSize: 19 }} />}
              </Box>

              {index !== trackingSteps.length - 1 && (
                <Box
                  sx={{
                    position: "absolute",
                    left: 14,
                    top: 31,
                    height: compact ? 27 : 39,
                    width: 2,
                    bgcolor:
                      completed && index < activeStep ? "#4f46e5" : "#e2e8f0",
                  }}
                />
              )}

              <Box sx={{ pb: 2 }}>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: current ? 800 : 600,
                    color: completed ? "#172554" : "#94a3b8",
                  }}
                >
                  {step}
                </Typography>

                {history?.updatedAt && (
                  <Typography
                    variant="caption"
                    sx={{
                      display: "block",
                      color: "#94a3b8",
                      mt: 0.3,
                    }}
                  >
                    {new Date(history.updatedAt).toLocaleString("en-IN")}
                  </Typography>
                )}

                {current && (
                  <Chip
                    label={t("currentStatus")}
                    size="small"
                    sx={{
                      mt: 0.7,
                      height: 21,
                      fontSize: 10,
                      fontWeight: 700,
                      bgcolor: "#eef2ff",
                      color: "#4338ca",
                    }}
                  />
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    );
  };

  // SUMMARY CARD
  const SummaryCard = ({ title, count, icon, color, bg }) => (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.8, sm: 2.5 },
        borderRadius: 3,
        border: "1px solid #e8edf5",
        height: "100%",
        transition: "all .25s ease",
        "&:hover": {
          transform: { xs: "none", md: "translateY(-4px)" },
          boxShadow: "0 10px 25px rgba(15,23,42,0.06)",
        },
      }}
    >
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: "#94a3b8",
              fontSize: { xs: 10, sm: 12 },
              fontWeight: 700,
            }}
          >
            {title}
          </Typography>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#172554",
              mt: 1,
              fontSize: { xs: 24, sm: 30 },
            }}
          >
            {count}
          </Typography>
        </Box>

        <Avatar
          sx={{
            width: { xs: 38, sm: 48 },
            height: { xs: 38, sm: 48 },
            bgcolor: bg,
            color,
            borderRadius: 2.5,
            flexShrink: 0,
          }}
        >
          {icon}
        </Avatar>
      </Stack>
    </Paper>
  );

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          maxWidth: 1500,
          mx: "auto",
          bgcolor: "#f5f7fc",
          px: { xs: 1.5, sm: 2.5, md: 4 },
          py: 3,
          pt: { xs: 8, md: 9 },
          boxSizing: "border-box",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          backPath="/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("myOrders") },
          ]}
        />

        {/* HEADER */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "stretch", sm: "center" },
            mb: 3,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#172554",
                fontSize: { xs: 26, md: 32 },
              }}
            >
              {t("myOrders")}
            </Typography>

            <Typography sx={{ color: "#8490a5", fontSize: 14, mt: 0.7 }}>
              {t("managePurchasesTrackDeliveries")}
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CachedIcon />
              )
            }
            onClick={() => {
              getOrders();
              getMyReviews();
            }}
            disabled={loading}
            sx={{
              borderRadius: 2.5,
              px: 2.5,
              py: 1.2,
              fontWeight: 700,
              textTransform: "none",
              color: "#4338ca",
              borderColor: "#c7d2fe",
              bgcolor: "#fff",
              alignSelf: { xs: "flex-start", sm: "auto" },
              "&:hover": {
                bgcolor: "#eef2ff",
                borderColor: "#818cf8",
              },
            }}
          >
            {loading ? t("refreshing") : t("refreshOrders")}
          </Button>
        </Stack>

        {/* HERO BANNER */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5, md: 3.5 },
            mb: 3,
            borderRadius: 4,
            color: "#fff",
            background:
              "linear-gradient(115deg, #1e1b4b 0%, #3730a3 55%, #6366f1 100%)",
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
              right: -60,
              top: -100,
            }}
          />

          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: "center", position: "relative" }}
          >
            <Avatar
              sx={{
                width: { xs: 45, sm: 58 },
                height: { xs: 45, sm: 58 },
                bgcolor: "rgba(255,255,255,0.15)",
                color: "#fff",
                borderRadius: 3,
                flexShrink: 0,
              }}
            >
              <ShoppingBagOutlinedIcon fontSize="large" />
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{ fontSize: { xs: 17, sm: 23 }, fontWeight: 800 }}
              >
                {t("shoppingDashboard")}
              </Typography>

              <Typography
                sx={{ fontSize: 13, color: "#e0e7ff", mt: 0.5 }}
              >
                {t("ordersDeliveryUpdatesDescription")}
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", mt: 3, position: "relative" }}
          >
            <Inventory2OutlinedIcon sx={{ fontSize: 18 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
              {totalOrders} {t("totalOrders")}
            </Typography>
          </Stack>
        </Paper>

        {/* SUMMARY CARDS */}
        <Grid container spacing={{ xs: 1.5, sm: 2.5 }} sx={{ mb: 4 }}>
          <Grid size={{ xs: 6, sm: 6, md: 3 }}>
            <SummaryCard
              title={t("totalOrders")}
              count={totalOrders}
              icon={<ShoppingBagOutlinedIcon />}
              color="#4f46e5"
              bg="#eef2ff"
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, md: 3 }}>
            <SummaryCard
              title={t("inProgress")}
              count={pendingOrders}
              icon={<PendingActionsIcon />}
              color="#d97706"
              bg="#fffbeb"
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, md: 3 }}>
            <SummaryCard
              title={t("delivered")}
              count={deliveredOrders}
              icon={<DoneAllIcon />}
              color="#059669"
              bg="#ecfdf5"
            />
          </Grid>

          <Grid size={{ xs: 6, sm: 6, md: 3 }}>
            <SummaryCard
              title={t("cancelled")}
              count={cancelledOrders}
              icon={<CancelOutlinedIcon />}
              color="#dc2626"
              bg="#fff1f2"
            />
          </Grid>
        </Grid>

        {/* SECTION TITLE */}
        <Box sx={{ mb: 3, mt: 5 }}>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              color: "#172554",
              fontSize: { xs: 20, sm: 24 },
            }}
          >
            {t("recentOrders")}
          </Typography>

          <Typography sx={{ color: "#94a3b8", fontSize: 13, mt: 0.5 }}>
            {t("viewOrderDetailsPaymentDelivery")}
          </Typography>
        </Box>

        {/* LOADING */}
        {loading && order.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              py: 8,
              textAlign: "center",
              borderRadius: 3,
              border: "1px solid #e9edf5",
            }}
          >
            <CircularProgress sx={{ color: "#4f46e5" }} />
            <Typography sx={{ color: "#8490a5", mt: 2, fontSize: 14 }}>
              {t("loadingYourOrders")}
            </Typography>
          </Paper>
        )}

        {/* EMPTY STATE */}
        {!loading && order.length === 0 && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 6 },
              textAlign: "center",
              borderRadius: 4,
              border: "1px solid #e5eaf2",
            }}
          >
            <Avatar
              sx={{
                width: 85,
                height: 85,
                mx: "auto",
                mb: 2,
                bgcolor: "#eef2ff",
                color: "#6366f1",
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: 42 }} />
            </Avatar>

            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: "#172554" }}
            >
              {t("noOrdersYet")}
            </Typography>

            <Typography
              sx={{
                color: "#94a3b8",
                fontSize: 14,
                mt: 1,
                mb: 3,
              }}
            >
              {t("ordersAppearAfterPurchase")}
            </Typography>

            <Button
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/view-product")}
              sx={{
                bgcolor: "#4f46e5",
                borderRadius: 2,
                px: 3,
                py: 1.2,
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { bgcolor: "#4338ca" },
              }}
            >
              {t("exploreProducts")}
            </Button>
          </Paper>
        )}

        {/* ORDER CARDS */}
        <Stack spacing={3}>
          {order.map((item) => {
            const status = item.orderStatus || "Pending";
            const statusStyle = getStatusStyle(status);
            const paymentStatus = getPaymentStatus(item);
            const paymentStyle = getPaymentStyle(paymentStatus);

            const isPaid = paymentStatus.toLowerCase() === "paid";
            const isPaymentFailed = paymentStatus.toLowerCase() === "failed";
            const isCancelled = status.toLowerCase() === "cancelled";
            const isDelivered = status.toLowerCase() === "delivered";
            const cancellationRequested = item.cancellation?.requested;

            const translatedStatus = {
              pending: t("pending"),
              confirmed: t("confirmed"),
              processing: t("processing"),
              shipped: t("shipped"),
              "out for delivery": t("outForDelivery"),
              delivered: t("delivered"),
              cancelled: t("cancelled"),
            }[status.toLowerCase()] || status;

            return (
              <Paper
                key={item._id}
                elevation={0}
                sx={{
                  overflow: "hidden",
                  borderRadius: 3.5,
                  border: "1px solid #e5eaf3",
                  bgcolor: "#fff",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    boxShadow: "0 12px 30px rgba(30,41,59,0.07)",
                    borderColor: "#c7d2fe",
                  },
                }}
              >
                {/* ORDER HEADER */}
                <Box
                  sx={{
                    p: { xs: 2, md: 2.5 },
                    bgcolor: "#fafbff",
                    borderBottom: "1px solid #edf0f5",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    sx={{
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >
                    <Box sx={{ minWidth: 0, flex: "1 1 130px" }}>
                      <Typography
                        sx={{
                          fontSize: 10,
                          fontWeight: 800,
                          color: "#94a3b8",
                          letterSpacing: 1,
                        }}
                      >
                        {t("orderNumber").toUpperCase()}
                      </Typography>

                      <Typography
                        sx={{
                          fontWeight: 800,
                          color: "#172033",
                          fontSize: 15,
                          mt: 0.5,
                          overflowWrap: "anywhere",
                        }}
                      >
                        #{item.orderNumber || item._id}
                      </Typography>
                    </Box>

                    <Divider
                      orientation="vertical"
                      flexItem
                      sx={{ display: { xs: "none", sm: "block" } }}
                    />

                    <Box sx={{ flex: "1 1 120px" }}>
                      <Stack
                        direction="row"
                        spacing={0.8}
                        sx={{ alignItems: "center" }}
                      >
                        <CalendarMonthIcon
                          sx={{ fontSize: 17, color: "#94a3b8" }}
                        />
                        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                          {t("orderDate").toUpperCase()}
                        </Typography>
                      </Stack>

                      <Typography
                        sx={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#475569",
                          mt: 0.5,
                        }}
                      >
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : t("dateUnavailable")}
                      </Typography>
                    </Box>

                    <Box sx={{ flexGrow: 1 }} />

                    <Box
                      sx={{
                        px: 1.8,
                        py: 0.9,
                        borderRadius: 2,
                        bgcolor: "#eef2ff",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 10,
                          fontWeight: 800,
                          color: "#818cf8",
                        }}
                      >
                        {t("totalAmount").toUpperCase()}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 18,
                          fontWeight: 800,
                          color: "#4338ca",
                        }}
                      >
                        ₹{Number(item.grandTotal || 0).toLocaleString("en-IN")}
                      </Typography>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      sx={{ flexWrap: "wrap" }}
                    >
                      <Chip
                        icon={isCancelled ? <CloseIcon /> : <CheckCircleIcon />}
                        label={translatedStatus}
                        sx={{
                          height: 35,
                          px: 0.5,
                          fontWeight: 800,
                          bgcolor: statusStyle.bgcolor,
                          color: statusStyle.color,
                          border: `1px solid ${statusStyle.border}`,
                          "& .MuiChip-icon": { color: statusStyle.color },
                        }}
                      />

                      <Chip
                        label={paymentStyle.label}
                        color={paymentStyle.color}
                        variant="outlined"
                        sx={{
                          height: 35,
                          px: 0.5,
                          fontWeight: 800,
                          borderRadius: 2,
                          bgcolor: paymentStyle.bgcolor,
                          borderColor: paymentStyle.border,
                        }}
                      />
                    </Stack>
                  </Stack>
                </Box>

                {/* ORDER BODY */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      lg: "minmax(0, 1.5fr) minmax(280px, 0.85fr)",
                    },
                    gap: { xs: 2.5, md: 3 },
                    p: { xs: 2, md: 3 },
                  }}
                >
                  {/* PRODUCT DETAILS */}
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 14,
                        color: "#172033",
                        mb: 2.5,
                      }}
                    >
                      {t("orderedProducts")}
                    </Typography>

                    {item.products?.length > 0 ? (
                      item.products.map((p, index) => {
                        const quantity = Number(p.quantity || 1);
                        const imageUrl = getImageUrl(p.image);
                        const alreadyReviewed = isProductReviewed(item, p);

                        return (
                          <Box key={p._id || index}>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                mb: 2.5,
                                flexWrap: "wrap",
                              }}
                            >
                              <Box
                                sx={{
                                  width: { xs: 85, sm: 125 },
                                  height: { xs: 85, sm: 125 },
                                  borderRadius: 2.5,
                                  bgcolor: "#f8faff",
                                  border: "1px solid #edf0f5",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  overflow: "hidden",
                                  flexShrink: 0,
                                }}
                              >
                                {imageUrl ? (
                                  <Box
                                    component="img"
                                    src={imageUrl}
                                    alt={p.name}
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                    sx={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "contain",
                                      p: 1,
                                    }}
                                  />
                                ) : (
                                  <ShoppingBagOutlinedIcon
                                    sx={{
                                      fontSize: 42,
                                      color: "#94a3b8",
                                    }}
                                  />
                                )}
                              </Box>

                              <Box sx={{ flex: 1, minWidth: 120 }}>
                                <Typography
                                  sx={{
                                    fontWeight: 800,
                                    color: "#172033",
                                    fontSize: 15,
                                  }}
                                >
                                  {p.name || t("product")}
                                </Typography>

                                <Typography
                                  sx={{
                                    fontSize: 12,
                                    color: "#94a3b8",
                                    mt: 0.8,
                                  }}
                                >
                                  {t("quantity")}: {quantity}
                                </Typography>

                                <Typography
                                  sx={{
                                    fontSize: 19,
                                    fontWeight: 800,
                                    color: "#4338ca",
                                    mt: 1,
                                  }}
                                >
                                  ₹
                                  {Number(
                                    p.total ?? Number(p.price || 0) * quantity,
                                  ).toLocaleString("en-IN")}
                                </Typography>

                                {isDelivered &&
                                  isPaid &&
                                  (alreadyReviewed ? (
                                    <Chip
                                      icon={<CheckCircleIcon />}
                                      label={t("reviewed")}
                                      size="small"
                                      color="success"
                                      sx={{ mt: 1.5, fontWeight: 700 }}
                                    />
                                  ) : (
                                    <Button
                                      variant="outlined"
                                      size="small"
                                      startIcon={<RateReviewIcon />}
                                      onClick={() => handleOpenReview(item, p)}
                                      sx={{
                                        mt: 1.5,
                                        borderRadius: 2,
                                        textTransform: "none",
                                        fontWeight: 700,
                                        borderColor: "#4f46e5",
                                        color: "#4f46e5",
                                        "&:hover": {
                                          bgcolor: "#eef2ff",
                                          borderColor: "#4338ca",
                                        },
                                      }}
                                    >
                                      {t("writeReview")}
                                    </Button>
                                  ))}
                              </Box>
                            </Box>

                            {index !== item.products.length - 1 && (
                              <Divider sx={{ mb: 2.5 }} />
                            )}
                          </Box>
                        );
                      })
                    ) : (
                      <Typography
                        sx={{ color: "text.secondary", fontSize: 13 }}
                      >
                        {t("noProductsFound")}
                      </Typography>
                    )}

                    {/* CANCELLATION REQUEST INFO */}
                    {cancellationRequested && !isCancelled && (
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.8,
                          mt: 2,
                          borderRadius: 2,
                          bgcolor: "#fffbeb",
                          border: "1px solid #fde68a",
                        }}
                      >
                        <Typography
                          sx={{
                            color: "#92400e",
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          {t("cancellationRequestSubmitted")}
                        </Typography>

                        <Typography
                          sx={{
                            color: "#a16207",
                            fontSize: 12,
                            mt: 0.5,
                          }}
                        >
                          {t("cancellationAwaitingProcessing")}
                        </Typography>
                      </Paper>
                    )}

                    {/* ACTION BUTTONS */}
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      useFlexGap
                      sx={{
                        mt: 2.5,
                        flexWrap: "wrap",
                        "& .MuiButton-root": {
                          width: { xs: "100%", sm: "auto" },
                        },
                      }}
                    >
                      {canEditOrder(item) && (
                        <>
                          <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenAddProduct(item)}
                            sx={{
                              borderRadius: 2,
                              px: 2.5,
                              py: 1.2,
                              bgcolor: "#059669",
                              textTransform: "none",
                              fontWeight: 700,
                              "&:hover": { bgcolor: "#047857" },
                            }}
                          >
                            {t("addProduct")}
                          </Button>

                          <Button
                            variant="outlined"
                            startIcon={<EditIcon />}
                            onClick={() => handleOpenEditOrder(item)}
                            sx={{
                              borderRadius: 2,
                              px: 2.5,
                              py: 1.2,
                              color: "#4f46e5",
                              borderColor: "#c7d2fe",
                              textTransform: "none",
                              fontWeight: 700,
                              "&:hover": {
                                bgcolor: "#eef2ff",
                                borderColor: "#818cf8",
                              },
                            }}
                          >
                            {t("editOrder")}
                          </Button>
                        </>
                      )}

                      {!isPaid && !isCancelled && (
                        <Button
                          variant="contained"
                          startIcon={<ShoppingCartOutlinedIcon />}
                          onClick={() => handlePayNow(item)}
                          sx={{
                            borderRadius: 2,
                            px: 2.5,
                            py: 1.2,
                            bgcolor: isPaymentFailed ? "#dc2626" : "#059669",
                            textTransform: "none",
                            fontWeight: 700,
                            "&:hover": {
                              bgcolor: isPaymentFailed ? "#b91c1c" : "#047857",
                            },
                          }}
                        >
                          {isPaymentFailed ? t("retryPayment") : t("payNow")}
                        </Button>
                      )}

                      <Button
                        variant="contained"
                        startIcon={<LocationOnIcon />}
                        disabled={!isPaid || isCancelled}
                        onClick={() => setSelectedOrder(item)}
                        sx={{
                          borderRadius: 2,
                          px: 2.5,
                          py: 1.2,
                          bgcolor: "#4f46e5",
                          textTransform: "none",
                          fontWeight: 700,
                          "&:hover": { bgcolor: "#4338ca" },
                          "&.Mui-disabled": {
                            bgcolor: "#e2e8f0",
                            color: "#94a3b8",
                          },
                        }}
                      >
                        {t("trackOrder")}
                      </Button>

                      {item.orderStatus === "Delivered" && isPaid && (
                        <>
                          <Button
                            variant="contained"
                            startIcon={<InsertDriveFileIcon />}
                            onClick={() => DownloadInvoice(item._id)}
                            sx={{
                              borderRadius: 2,
                              px: 2.5,
                              py: 1.2,
                              bgcolor: "#4f46e5",
                              textTransform: "none",
                              fontWeight: 700,
                              "&:hover": { bgcolor: "#4338ca" },
                            }}
                          >
                            {t("generateInvoice")}
                          </Button>

                          <Button
                            variant="contained"
                            startIcon={<CachedIcon />}
                            onClick={() => Handlrefund(item)}
                            sx={{
                              borderRadius: 2,
                              px: 2.5,
                              py: 1.2,
                              bgcolor: "#4f46e5",
                              textTransform: "none",
                              fontWeight: 700,
                              "&:hover": { bgcolor: "#4338ca" },
                            }}
                          >
                            {t("returnRefund")}
                          </Button>
                        </>
                      )}

                      <Button
                        variant="outlined"
                        color="error"
                        startIcon={<CancelOutlinedIcon />}
                        disabled={
                          isCancelled || isDelivered || cancellationRequested
                        }
                        onClick={() => handlcancelrequest(item._id)}
                        sx={{
                          borderRadius: 2,
                          px: 2.5,
                          py: 1.2,
                          textTransform: "none",
                          fontWeight: 700,
                          "&:hover": {
                            bgcolor: "#fff1f2",
                            borderColor: "#dc2626",
                          },
                          "&.Mui-disabled": {
                            borderColor: "#e2e8f0",
                            color: "#94a3b8",
                          },
                        }}
                      >
                        {cancellationRequested
                          ? t("cancellationRequested")
                          : t("cancelOrder")}
                      </Button>
                    </Stack>
                  </Box>

                  {/* TRACKING PANEL */}
                  <Box
                    sx={{
                      minWidth: 0,
                      bgcolor: "#f8faff",
                      border: "1px solid #edf0f5",
                      borderRadius: 3,
                      p: { xs: 2, md: 2.5 },
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1.2}
                      sx={{ alignItems: "center", mb: 2.5 }}
                    >
                      <Avatar
                        sx={{
                          width: 37,
                          height: 37,
                          bgcolor: "#eef2ff",
                          color: "#4f46e5",
                        }}
                      >
                        <LocalShippingIcon fontSize="small" />
                      </Avatar>

                      <Box>
                        <Typography
                          sx={{
                            fontWeight: 800,
                            color: "#172033",
                            fontSize: 14,
                          }}
                        >
                          {t("orderTracking")}
                        </Typography>

                        <Typography sx={{ fontSize: 11, color: "#94a3b8" }}>
                          {t("deliveryProgress")}
                        </Typography>
                      </Box>
                    </Stack>

                    <Divider sx={{ mb: 2.5 }} />

                    {isPaid ? (
                      <TrackingTimeline item={item} compact />
                    ) : (
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2.5,
                          borderRadius: 2.5,
                          bgcolor: isPaymentFailed ? "#fff1f2" : "#fffbeb",
                          border: `1px solid ${
                            isPaymentFailed ? "#fecaca" : "#fde68a"
                          }`,
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ alignItems: "center" }}
                        >
                          <PendingActionsIcon
                            sx={{
                              color: isPaymentFailed ? "#dc2626" : "#d97706",
                            }}
                          />

                          <Typography
                            sx={{
                              fontWeight: 800,
                              color: isPaymentFailed ? "#dc2626" : "#92400e",
                            }}
                          >
                            {isPaymentFailed
                              ? t("paymentFailed")
                              : t("paymentPending")}
                          </Typography>
                        </Stack>

                        <Typography
                          sx={{
                            fontSize: 12,
                            mt: 1,
                            color: "text.secondary",
                          }}
                        >
                          {isPaymentFailed
                            ? t("paymentUnsuccessfulRetry")
                            : t("completePaymentToProcessOrder")}
                        </Typography>

                        {!isCancelled && (
                          <Button
                            size="small"
                            onClick={() => handlePayNow(item)}
                            sx={{
                              mt: 1.5,
                              fontWeight: 700,
                              textTransform: "none",
                            }}
                          >
                            {isPaymentFailed ? t("retryPayment") : t("payNow")}
                          </Button>
                        )}
                      </Paper>
                    )}
                  </Box>
                </Box>
              </Paper>
            );
          })}
        </Stack>

        {/* REVIEW DIALOG */}
        <Dialog
          open={reviewDialog}
          onClose={() => {
            if (!review.loading) setReviewDialog(false);
          }}
          fullWidth
          maxWidth="sm"
          slotProps={{
            paper: {
              sx: { borderRadius: 3, p: 1 },
            },
          }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography fontSize={21} fontWeight={800} color="#172554">
              {t("writeReview")}
            </Typography>

            <Typography fontSize={13} color="text.secondary" mt={0.5}>
              {t("shareProductExperience")}
            </Typography>
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2.5} mt={1}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: "#f8fafc",
                  borderRadius: 2,
                  border: "1px solid #e2e8f0",
                }}
              >
                <Typography fontWeight={700} color="#334155">
                  {selectedProduct?.name ||
                    selectedProduct?.productId?.productName ||
                    t("product")}
                </Typography>

                <Typography fontSize={12} color="text.secondary">
                  {t("order")}: {selectedReviewOrder?.orderNumber}
                </Typography>
              </Box>

              <Box>
                <Typography fontWeight={700} mb={1}>
                  {t("yourRating")}
                </Typography>

                <Rating
                  name="rating"
                  value={review.rating}
                  onChange={handlupdaterating}
                  size="large"
                />

                <Typography fontSize={12} color="text.secondary" mt={0.5}>
                  {t("rateProductExperience")}
                </Typography>
              </Box>

              <TextField
                fullWidth
                name="reviewTitle"
                label={t("reviewTitle")}
                placeholder={t("reviewTitlePlaceholder")}
                value={review.reviewTitle}
                onChange={handlupdaterating}
              />

              <TextField
                fullWidth
                name="reviewDescription"
                label={t("reviewDescription")}
                placeholder={t("reviewDescriptionPlaceholder")}
                multiline
                rows={4}
                value={review.reviewDescription}
                onChange={handlupdaterating}
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setReviewDialog(false)}
              disabled={review.loading}
              sx={{
                textTransform: "none",
                color: "#64748b",
                fontWeight: 700,
              }}
            >
              {t("cancel")}
            </Button>

            <Button
              variant="contained"
              onClick={handleSubmitReview}
              disabled={review.loading}
              sx={{
                bgcolor: "#4f46e5",
                borderRadius: 2,
                px: 3,
                textTransform: "none",
                fontWeight: 700,
                "&:hover": { bgcolor: "#4338ca" },
              }}
            >
              {review.loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                t("submitReview")
              )}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ADD PRODUCT DIALOG */}
        <Dialog
          open={addProductDialog}
          onClose={() => {
            if (!addProductLoading) setAddProductDialog(false);
          }}
          fullWidth
          maxWidth="sm"
          slotProps={{
            paper: {
              sx: { borderRadius: 3, p: 1 },
            },
          }}
        >
          <DialogTitle>
            <Typography fontSize={21} fontWeight={800} color="#172554">
              {t("addProduct")}
            </Typography>

            <Typography fontSize={13} color="text.secondary" mt={0.5}>
              {t("searchSelectProductToAdd")}
            </Typography>
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2.5} mt={1}>
              <Autocomplete
                fullWidth
                openOnFocus
                options={availableProducts}
                value={selectedAddProduct}
                loading={productsLoading}
                onChange={handleSelectAddProduct}
                getOptionLabel={(option) =>
                  option?.productName || option?.name || option?._id || ""
                }
                isOptionEqualToValue={(option, value) =>
                  option?._id === value?._id
                }
                noOptionsText={
                  productsLoading
                    ? t("loadingProducts")
                    : t("noProductsFound")
                }
                renderOption={(props, option) => {
                  const { key, ...optionProps } = props;

                  return (
                    <li key={key || option?._id} {...optionProps}>
                      <Stack
                        direction="row"
                        spacing={2}
                        sx={{
                          alignItems: "center",
                          width: "100%",
                          py: 1,
                        }}
                      >
                        <Avatar
                          variant="rounded"
                          src={
                            getImageUrl(
                              option?.productImage || option?.image,
                            ) || undefined
                          }
                          sx={{
                            width: 48,
                            height: 48,
                            bgcolor: "#eef2ff",
                            color: "#4f46e5",
                          }}
                        >
                          <ShoppingBagOutlinedIcon />
                        </Avatar>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography fontWeight={700} fontSize={14}>
                            {option?.productName || option?.name || t("product")}
                          </Typography>

                          <Typography fontSize={12} color="text.secondary">
                            ₹
                            {Number(option?.price || 0).toLocaleString("en-IN")}
                          </Typography>
                        </Box>

                        <Chip
                          size="small"
                          label={`${t("stock")}: ${option?.stock ?? "N/A"}`}
                          variant="outlined"
                        />
                      </Stack>
                    </li>
                  );
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label={t("searchProduct")}
                    placeholder={t("typeProductName")}
                  />
                )}
              />

              {selectedAddProduct && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    border: "1px solid #c7d2fe",
                    bgcolor: "#f8faff",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: "center" }}
                  >
                    <Avatar
                      variant="rounded"
                      src={
                        getImageUrl(
                          selectedAddProduct.productImage ||
                            selectedAddProduct.image,
                        ) || undefined
                      }
                      sx={{
                        width: 65,
                        height: 65,
                        bgcolor: "#eef2ff",
                        color: "#4f46e5",
                      }}
                    >
                      <ShoppingBagOutlinedIcon />
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={800} color="#172554">
                        {selectedAddProduct.productName ||
                          selectedAddProduct.name ||
                          t("product")}
                      </Typography>

                      <Typography fontWeight={800} color="#4338ca" mt={0.5}>
                        ₹
                        {Number(selectedAddProduct.price || 0).toLocaleString(
                          "en-IN",
                        )}
                      </Typography>

                      <Typography fontSize={12} color="#059669" mt={0.5}>
                        {t("availableStock")}: {selectedAddProduct.stock}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              )}

              <TextField
                fullWidth
                type="number"
                label={t("quantity")}
                value={addProductQuantity}
                disabled={!selectedAddProduct}
                onChange={(e) => setAddProductQuantity(e.target.value)}
                slotProps={{
                  htmlInput: {
                    min: 1,
                    max: selectedAddProduct?.stock || 1,
                  },
                }}
                helperText={
                  selectedAddProduct
                    ? t("maximumAvailableQuantity", {
                        count: selectedAddProduct.stock,
                      })
                    : t("firstSelectProduct")
                }
              />

              <Typography fontSize={12} color="text.secondary">
                {t("order")}:{" "}
                {addProductOrder?.orderNumber || addProductOrder?._id}
              </Typography>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setAddProductDialog(false)}
              disabled={addProductLoading}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                color: "#64748b",
              }}
            >
              {t("cancel")}
            </Button>

            <Button
              variant="contained"
              onClick={handleAddProduct}
              disabled={
                addProductLoading ||
                productsLoading ||
                !selectedAddProduct ||
                !Number.isInteger(Number(addProductQuantity)) ||
                Number(addProductQuantity) < 1 ||
                Number(addProductQuantity) >
                  Number(selectedAddProduct?.stock || 0)
              }
              sx={{
                bgcolor: "#059669",
                borderRadius: 2,
                px: 3,
                textTransform: "none",
                fontWeight: 700,
                "&:hover": { bgcolor: "#047857" },
              }}
            >
              {addProductLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                t("addProduct")
              )}
            </Button>
          </DialogActions>
        </Dialog>

        {/* EDIT ORDER DIALOG */}
        <Dialog
          open={editOrderDialog}
          onClose={() => {
            if (!editOrderLoading) setEditOrderDialog(false);
          }}
          fullWidth
          maxWidth="sm"
          slotProps={{
            paper: {
              sx: { borderRadius: 3, p: 1 },
            },
          }}
        >
          <DialogTitle>
            <Typography fontSize={21} fontWeight={800} color="#172554">
              {t("editOrder")}
            </Typography>

            <Typography fontSize={13} color="text.secondary" mt={0.5}>
              {t("updateProductQuantitiesRemove")}
            </Typography>
          </DialogTitle>

          <DialogContent>
            <Stack spacing={2} mt={1}>
              {editOrderData.map((product, index) => (
                <Paper
                  key={`${product.id}_${index}`}
                  elevation={0}
                  sx={{
                    p: 2,
                    border: "1px solid #e2e8f0",
                    borderRadius: 2,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        fontWeight={700}
                        color="#172033"
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {product.name}
                      </Typography>

                      <Typography
                        fontSize={11}
                        color="text.secondary"
                        sx={{ overflowWrap: "anywhere", mt: 0.5 }}
                      >
                        ID: {product.id}
                      </Typography>
                    </Box>

                    <IconButton
                      color="error"
                      disabled={editOrderLoading}
                      onClick={() => handleRemoveEditProduct(index)}
                    >
                      <RemoveCircleOutlineIcon />
                    </IconButton>
                  </Stack>

                  <TextField
                    fullWidth
                    type="number"
                    label={t("quantity")}
                    size="small"
                    value={product.quantity}
                    disabled={editOrderLoading}
                    onChange={(e) => handleEditQuantity(index, e.target.value)}
                    slotProps={{
                      htmlInput: { min: 1 },
                    }}
                    sx={{ mt: 2 }}
                  />
                </Paper>
              ))}

              {editOrderData.length === 0 && (
                <Typography
                  textAlign="center"
                  color="error"
                  fontSize={13}
                  py={3}
                >
                  {t("noProductsAvailableAddOne")}
                </Typography>
              )}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button
              onClick={() => setEditOrderDialog(false)}
              disabled={editOrderLoading}
              sx={{
                textTransform: "none",
                color: "#64748b",
                fontWeight: 700,
              }}
            >
              {t("cancel")}
            </Button>

            <Button
              variant="contained"
              onClick={handleEditOrder}
              disabled={editOrderLoading || editOrderData.length === 0}
              sx={{
                bgcolor: "#4f46e5",
                borderRadius: 2,
                px: 3,
                textTransform: "none",
                fontWeight: 700,
                "&:hover": { bgcolor: "#4338ca" },
              }}
            >
              {editOrderLoading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                t("saveChanges")
              )}
            </Button>
          </DialogActions>
        </Dialog>

        {/* TRACKING DIALOG */}
        <Dialog
          open={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          fullWidth
          maxWidth="sm"
          fullScreen={false}
          slotProps={{
            paper: {
              sx: {
                borderRadius: { xs: 2, sm: 3.5 },
                overflow: "hidden",
                m: { xs: 1, sm: 2 },
                width: { xs: "calc(100% - 16px)", sm: "100%" },
              },
            },
          }}
        >
          {selectedOrder && (
            <>
              <Box
                sx={{
                  p: 2.5,
                  color: "#fff",
                  background: "linear-gradient(110deg, #1e1b4b, #4f46e5)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: "rgba(255,255,255,0.15)",
                    color: "#fff",
                  }}
                >
                  <LocalShippingIcon />
                </Avatar>

                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: 17 }}>
                    {t("orderTracking")}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 12,
                      color: "#e0e7ff",
                      overflowWrap: "anywhere",
                    }}
                  >
                    #{selectedOrder.orderNumber || selectedOrder._id}
                  </Typography>
                </Box>

                <IconButton
                  onClick={() => setSelectedOrder(null)}
                  sx={{ color: "#fff" }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>

              <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    mb: 2.5,
                  }}
                >
                  <Typography sx={{ fontWeight: 700, color: "#172033" }}>
                    {t("deliveryProgress")}
                  </Typography>

                  <Chip
                    size="small"
                    label={
                      {
                        pending: t("pending"),
                        confirmed: t("confirmed"),
                        processing: t("processing"),
                        shipped: t("shipped"),
                        "out for delivery": t("outForDelivery"),
                        delivered: t("delivered"),
                        cancelled: t("cancelled"),
                      }[selectedOrder.orderStatus?.toLowerCase()] ||
                      selectedOrder.orderStatus ||
                      t("pending")
                    }
                    sx={{
                      fontWeight: 700,
                      bgcolor: getStatusStyle(selectedOrder.orderStatus)
                        .bgcolor,
                      color: getStatusStyle(selectedOrder.orderStatus).color,
                    }}
                  />
                </Stack>

                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 1.5, sm: 2.5 },
                    borderRadius: 2.5,
                    bgcolor: "#f8faff",
                    border: "1px solid #edf0f5",
                  }}
                >
                  <TrackingTimeline item={selectedOrder} />
                </Paper>
              </DialogContent>

              <DialogActions sx={{ p: 2.5, pt: 0 }}>
                <Button
                  variant="contained"
                  onClick={() => setSelectedOrder(null)}
                  sx={{
                    px: 3,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 700,
                    bgcolor: "#4f46e5",
                    "&:hover": { bgcolor: "#4338ca" },
                  }}
                >
                  {t("close")}
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </Drawers1>
  );
}