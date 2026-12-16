
import axios from "axios";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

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
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";

import AdminDrawer from "./AdminDrawer";
import Swal from "sweetalert2";
import PageHeader from "../ReuseComponent/PageHeader";

const API_URL = import.meta.env.VITE_API_URL;

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Singleview() {
  const [product, setProduct] = useState({});
  const [payment, setPayment] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const isFromOrder = location.state?.from === "order";

  // Fetch Product / Order Details
  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      if (isFromOrder) {
        const res = await axios.get(
          `${API_URL}/order/admin/single-order/${id}`,
          { withCredentials: true }
        );

        setProduct(res.data.deta || {});
        setPayment(res.data.payment || {});
      } else {
        const res = await axios.get(
          `${API_URL}/view/product/admin/single-product/${id}`,
          { withCredentials: true }
        );

        setProduct(res.data.data || {});
        setPayment({});
      }
    } catch (er) {
      // console.log("FETCH ERROR:", er.response?.data || er.message);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id, isFromOrder]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Order Product Snapshot
  const orderProducts = product.products || [];
  const firstOrderProduct = orderProducts[0] || {};

  // Display Values
  const displayName = isFromOrder
    ? firstOrderProduct.name
    : product.productName;

  const displayPrice = isFromOrder
    ? firstOrderProduct.price
    : product.price;

  const imagePath = isFromOrder
    ? firstOrderProduct.image
    : product.productImage;

  const imageUrl = imagePath
    ? imagePath.startsWith("http")
      ? imagePath
      : `${API_URL.replace(/\/$/, "")}/${imagePath.replace(/^\/+/, "")}`
    : "";

  // Stock Status (Product Mode Only)
  const stock = Number(product.stock || 0);

  const stockStatus =
    stock <= 0 ? "Out of Stock" : stock <= 5 ? "Low Stock" : "In Stock";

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
        title: "SKU Copied",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Unable to copy SKU",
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
            color: color,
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
        {/* Loading */}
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
              {isFromOrder ? "Order Not Found" : "Product Not Found"}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Unable to fetch details.
            </Typography>

            <Button
              variant="contained"
              sx={{ mt: 3 }}
              onClick={() => navigate(-1)}
            >
              Go Back
            </Button>
          </Paper>
        ) : (
          <>
            <PageHeader
              title={isFromOrder ? "Order Details" : "Product Details"}
              subtitle={
                isFromOrder
                  ? "View saved order and payment information"
                  : "View product information"
              }
              backPath={
                isFromOrder ? "/admin/vieworder" : "/admin/view-product"
              }
              breadcrumbs={
                isFromOrder
                  ? [
                      { label: "Dashboard", path: "/admin/home" },
                      { label: "Orders", path: "/admin/vieworder" },
                      { label: "Order Details" },
                    ]
                  : [
                      { label: "Dashboard", path: "/admin/home" },
                      { label: "Products", path: "/admin/view-product" },
                      { label: "Product Details" },
                    ]
              }
            />

            {/* Page Header */}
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
                    {isFromOrder ? "Order Overview" : "Product Overview"}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5 }}
                  >
                    {isFromOrder
                      ? `Order Number: ${product.orderNumber || "—"}`
                      : "Complete product information and inventory details"}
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
                      title="Order Subtotal"
                      value={formatCurrency(payment.Subtotal)}
                      subtitle="Saved order subtotal"
                      icon={<CurrencyRupeeIcon />}
                      color="#4f46e5"
                      bg="#eef2ff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title="Tax Amount"
                      value={formatCurrency(payment.Tax_Amount)}
                      subtitle={`${payment.Tax ?? 0}% tax`}
                      icon={<PercentIcon />}
                      color="#d97706"
                      bg="#fffbeb"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title="Grand Total"
                      value={formatCurrency(payment.Grand_Total)}
                      subtitle="Total payable amount"
                      icon={<CurrencyRupeeIcon />}
                      color="#0891b2"
                      bg="#ecfeff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <OverviewCard
                      title="Payment Status"
                      value={payment.Payment_Status || "—"}
                      subtitle="Payment information"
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
                      title="Product Price"
                      value={formatCurrency(product.price)}
                      subtitle="Current selling price"
                      icon={<CurrencyRupeeIcon />}
                      color="#4f46e5"
                      bg="#eef2ff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <OverviewCard
                      title="Available Stock"
                      value={stock}
                      subtitle={stockStatus}
                      icon={<Inventory2OutlinedIcon />}
                      color="#0891b2"
                      bg="#ecfeff"
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                    <OverviewCard
                      title="Product Tax"
                      value={`${product.tax ?? 0}%`}
                      subtitle="Applicable tax rate"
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
                {/* Information */}
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #e8edf5",
                    borderRadius: 3,
                    overflow: "hidden",
                    mb: 3,
                    mt:4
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
                          {isFromOrder ? "Order Information" : "General Information"}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                          {isFromOrder
                            ? "Saved order details and product price snapshot"
                            : "Basic product identification details"}
                        </Typography>
                      </Box>
                    </Stack>

                    <Divider sx={{ my: 2.5 }} />

                    {isFromOrder ? (
                      <>
                        <Typography fontWeight={700} color="#334155" sx={{ mb: 1 }}>
                          Order Details
                        </Typography>

                        <DetailItem
                          label="Order Number"
                          value={product.orderNumber}
                        />

                        <DetailItem
                          label="Order ID"
                          value={product._id}
                        />

                        <DetailItem
                          label="Order Status"
                          value={product.orderStatus}
                        />

                        <DetailItem
                          label="Order Date"
                          value={
                            product.createdAt
                              ? new Date(product.createdAt).toLocaleString("en-IN")
                              : "—"
                          }
                        />

                        <Divider sx={{ my: 3 }} />

                        <Typography fontWeight={700} color="#334155" sx={{ mb: 1 }}>
                          Ordered Products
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
                              {item.name || "Product"}
                            </Typography>

                            <DetailItem
                              label="Product ID"
                              value={item.productId}
                            />

                            <DetailItem
                              label="Price at Order Time"
                              value={formatCurrency(item.price)}
                            />

                            <DetailItem
                              label="Ordered Quantity"
                              value={item.quantity}
                            />

                            <DetailItem
                              label="Product Total"
                              value={formatCurrency(item.total)}
                            />
                          </Box>
                        ))}
                      </>
                    ) : (
                      <>
                        {/* SKU Box */}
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
                                PRODUCT SKU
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

                            <Tooltip title="Copy SKU">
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
                              Product Details
                            </Typography>

                            <DetailItem
                              label="Product Name"
                              value={product.productName}
                            />

                            <DetailItem
                              label="Category"
                              value={product.category}
                            />

                            <DetailItem
                              label="Sub Category"
                              value={product.subCategory}
                            />

                            <DetailItem
                              label="Brand"
                              value={product.brand}
                            />

                            <DetailItem
                              label="Unit"
                              value={product.unit}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 6 }}>
                            <Typography
                              fontWeight={700}
                              color="#334155"
                              sx={{ mb: 1 }}
                            >
                              Inventory & Pricing
                            </Typography>

                            <DetailItem
                              label="Minimum Quantity"
                              value={product.minQty}
                            />

                            <DetailItem
                              label="Available Stock"
                              value={product.stock}
                            />

                            <DetailItem
                              label="Price"
                              value={
                                product.price != null
                                  ? formatCurrency(product.price)
                                  : "—"
                              }
                            />

                            <DetailItem
                              label="Tax"
                              value={
                                product.tax != null
                                  ? `${product.tax}%`
                                  : "—"
                              }
                            />

                            <DetailItem
                              label="Discount Type"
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
                        {isFromOrder ? "Payment Information" : "Product Description"}
                      </Typography>

                      <Typography variant="caption" color="text.secondary">
                        {isFromOrder
                          ? "Payment details associated with this order"
                          : "Additional product information"}
                      </Typography>
                    </Box>
                  </Stack>

                  <Divider sx={{ mb: 2 }} />

                  {isFromOrder ? (
                    <>
                      <DetailItem
                        label="Payment Status"
                        value={payment.Payment_Status}
                      />

                      <DetailItem
                        label="Payment Subtotal"
                        value={formatCurrency(payment.Subtotal)}
                      />

                      <DetailItem
                        label="Tax Rate"
                        value={`${payment.Tax ?? 0}%`}
                      />

                      <DetailItem
                        label="Tax Amount"
                        value={formatCurrency(payment.Tax_Amount)}
                      />

                      <DetailItem
                        label="Grand Total"
                        value={formatCurrency(payment.Grand_Total)}
                      />

                      <DetailItem
                        label="Transaction ID"
                        value={payment.Transaction_ID}
                      />

                      <DetailItem
                        label="Payment Date"
                        value={
                          payment.Payment_Date
                            ? new Date(payment.Payment_Date).toLocaleString("en-IN")
                            : "—"
                        }
                      />

                      <DetailItem
                        label="Payment Record ID"
                        value={payment._id}
                      />

                      {payment.Failure_Reason && (
                        <DetailItem
                          label="Failure Reason"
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
                      {product.description || "No description available."}
                    </Typography>
                  )}
                </Paper>
              </Grid>

              {/* Right Column */}
              <Grid size={{ xs: 12, md: 4}}>
                {/* Product Image */}
                <Paper
                  elevation={0}
                  sx={{
                    border: "1px solid #e8edf5",
                    borderRadius: 3,
                    overflow: "hidden",
                    mb: 3,
                    mt:4
                  }}
                >
                  <Box sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={800} color="#172554">
                      {isFromOrder ? "Ordered Product Image" : "Product Image"}
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                      Product visual preview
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
                          alt={displayName || "Product"}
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
                            No Product Image
                          </Typography>
                        </Stack>
                      )}
                    </Box>

                    <Typography fontWeight={700} color="#172554" sx={{ mt: 2 }}>
                      {displayName || "Product"}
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
                        : "No image uploaded"}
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
                        Order Summary
                      </Typography>
                    </Stack>

                    <Divider sx={{ mb: 2.5 }} />

                    <DetailItem
                      label="Total Products"
                      value={orderProducts.length}
                    />

                    <DetailItem
                      label="Total Quantity"
                      value={orderProducts.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      )}
                    />

                    <DetailItem
                      label="Order Status"
                      value={product.orderStatus}
                    />

                    <DetailItem
                      label="Payment Status"
                      value={payment.Payment_Status}
                    />

                    <Divider sx={{ my: 2.5 }} />

                    <DetailItem
                      label="Subtotal"
                      value={formatCurrency(payment.Subtotal)}
                    />

                    <DetailItem
                      label="Tax"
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
                        Grand Total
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
                        Stock Overview
                      </Typography>
                    </Stack>

                    <Divider sx={{ mb: 2.5 }} />

                    <Typography variant="body2" color="text.secondary">
                      Current Availability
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
                      label="Minimum Quantity"
                      value={product.minQty ?? "—"}
                    />

                    <DetailItem
                      label="Current Stock"
                      value={stock}
                    />

                    <DetailItem
                      label="Product Status"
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
                        Inventory information updated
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
