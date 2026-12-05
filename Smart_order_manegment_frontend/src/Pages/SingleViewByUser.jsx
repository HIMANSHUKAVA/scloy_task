import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";

import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";

import Drawers1 from "../Component/Drawers1";
import PriceSummary from "../ReuseComponent/PriceSummary";
import PageHeader from "../ReuseComponent/PageHeader";

export default function SingleViewByUser() {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [inputQuantity, setInputQuantity] = useState("1");

  const api_url = import.meta.env.VITE_API_URL;

  const navigate = useNavigate();
  const { id } = useParams();

  const fetchProduct = useCallback(
    async (signal) => {
      if (!id || !api_url) {
        setProduct(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const res = await axios.get(
          `${api_url}/view/product/user/single-view/${id}`,
          {
            withCredentials: true,
            signal,
          },
        );

        const data = res.data?.data || null;

        setProduct(data);
        setQuantity(1);
        setInputQuantity("1");
      } catch (error) {
        if (error.code !== "ERR_CANCELED") {
          console.error("Product Fetch Error:", error);
          setProduct(null);
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [api_url, id],
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchProduct(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchProduct]);

  const stock = useMemo(() => {
    return Math.max(0, Number(product?.stock) || 0);
  }, [product?.stock]);

  const imagePath = product?.productImage || "";

  const imageUrl = useMemo(() => {
    if (!imagePath) return "";

    const path = String(imagePath);

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    const baseUrl = api_url?.replace(/\/+$/, "");

    if (!baseUrl) return "";

    return `${baseUrl}/${path.replace(/^\/+/, "")}`;
  }, [imagePath, api_url]);

  const handleQuantityChange = (value) => {
    const newQuantity = Number(value);

    if (
      !Number.isInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > stock
    ) {
      return;
    }

    setQuantity(newQuantity);
    setInputQuantity(String(newQuantity));
  };

  const handleInputChange = (value) => {
    setInputQuantity(value);

    if (value === "") return;

    const newQuantity = Number(value);

    if (
      Number.isInteger(newQuantity) &&
      newQuantity >= 1 &&
      newQuantity <= stock
    ) {
      setQuantity(newQuantity);
    }
  };

  const handleAddQuantity = () => {
    const newQuantity = Number(inputQuantity);

    if (
      inputQuantity.trim() === "" ||
      !Number.isInteger(newQuantity) ||
      newQuantity < 1 ||
      newQuantity > stock
    ) {
      setInputQuantity(String(quantity));
      return;
    }

    setQuantity(newQuantity);
    setInputQuantity(String(newQuantity));
  };

  if (loading) {
    return (
      <Drawers1>
        <Box
          sx={{
            minHeight: "80vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      </Drawers1>
    );
  }

  if (!product?._id) {
    return (
      <Drawers1>
        <Box sx={{ p: 4, textAlign: "center", mt: 8 }}>
          <Typography variant="h5" fontWeight={700}>
            Product Not Found
          </Typography>

          <Button
            sx={{ mt: 2, textTransform: "none" }}
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
        </Box>
      </Drawers1>
    );
  }

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fc",
          px: { xs: 2, sm: 3, md: 4 },
          py: 3,
          pt: { xs: 8, md: 9 },
        }}
      >
        <PageHeader
          // title="Wholesaler Management"
          // subtitle="View, search and manage all your wholesalers."
          backPath="/view-product"
          breadcrumbs={[
            { label: "Dashboard", path: "/home" },
            { label: "view products", path: "/view-product" },
            { label: "product details" },
          ]}
        />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
          }}
          spacing={2}
          mb={3}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 3,
                bgcolor: "#e9edff",
                color: "#4f46e5",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <ShoppingBagIcon fontSize="large" />
            </Box>

            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                color="#172554"
                sx={{ fontSize: { xs: 25, md: 30 } }}
              >
                Product Details
              </Typography>

              <Typography color="text.secondary" fontSize={14}>
                Explore product information and pricing
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              py: 1,
              borderColor: "#cbd5e1",
              color: "#334155",
            }}
          >
            Back to Products
          </Button>
        </Stack>

        <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
          <Grid size={{ xs: 12, md: 7.5 }}>
            <Stack spacing={3}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 3 },
                  borderRadius: 4,
                  border: "1px solid #e5eaf2",
                  bgcolor: "#fff",
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  sx={{
                    alignItems: { xs: "flex-start", sm: "center" },
                    justifyContent: "space-between",
                  }}
                  spacing={1.5}
                  mb={3}
                >
                  <Typography variant="h6" fontWeight={800} color="#172554">
                    Product Overview
                  </Typography>

                  <Chip
                    icon={<VerifiedOutlinedIcon />}
                    label="Verified Product"
                    size="small"
                    sx={{
                      bgcolor: "#ecfdf5",
                      color: "#047857",
                      fontWeight: 700,
                    }}
                  />
                </Stack>

                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: "#f5f7ff",
                    border: "1px solid #e0e7ff",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="#64748b"
                    fontWeight={700}
                    letterSpacing={1.2}
                  >
                    PRODUCT SKU
                  </Typography>

                  <Typography
                    variant="h5"
                    fontWeight={800}
                    color="#3730a3"
                    letterSpacing={2}
                    mt={0.5}
                    sx={{ wordBreak: "break-word" }}
                  >
                    {product.sku || "N/A"}
                  </Typography>
                </Box>

                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: "#f8fafc",
                        borderRadius: 3,
                        border: "1px solid #edf0f5",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <LocalOfferOutlinedIcon color="primary" />

                        <Typography color="text.secondary" fontSize={13}>
                          Product Price
                        </Typography>
                      </Stack>

                      <Typography
                        variant="h5"
                        fontWeight={800}
                        color="#172554"
                        mt={1}
                      >
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: "#f8fafc",
                        borderRadius: 3,
                        border: "1px solid #edf0f5",
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <Inventory2OutlinedIcon color="primary" />

                        <Typography color="text.secondary" fontSize={13}>
                          Available Stock
                        </Typography>
                      </Stack>

                      <Typography
                        variant="h5"
                        fontWeight={800}
                        color={stock > 0 ? "#059669" : "#dc2626"}
                        mt={1}
                      >
                        {stock} Units
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" fontWeight={800} mb={2}>
                  Product Information
                </Typography>

                <Stack spacing={2}>
                  {[
                    ["Product Name", product.productName],
                    ["SKU", product.sku],
                    ["Available Units", product.stock],
                    ["Unit Price", `₹${product.price || 0}`],
                  ].map(([label, value]) => (
                    <Stack
                      key={label}
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                      spacing={2}
                    >
                      <Typography
                        color="text.secondary"
                        fontSize={14}
                        fontWeight={600}
                      >
                        {label}
                      </Typography>

                      <Typography
                        sx={{
                          minWidth: 0,
                          maxWidth: "65%",
                          overflowWrap: "anywhere",
                          textAlign: "right",
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#1e293b",
                        }}
                      >
                        {value !== null && value !== undefined && value !== ""
                          ? String(value)
                          : "N/A"}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <Divider sx={{ my: 3 }} />

                <Typography variant="h6" fontWeight={800} mb={1}>
                  Description
                </Typography>

                <Typography
                  sx={{
                    color: "text.secondary",
                    lineHeight: 1.9,
                    fontSize: 14,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {product.description || "No description available."}
                </Typography>
              </Paper>

              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 3 },
                  borderRadius: 4,
                  border: "1px solid #e5eaf2",
                }}
              >
                <Typography variant="h6" fontWeight={800} color="#172554">
                  Select Quantity
                </Typography>

                <Typography color="text.secondary" fontSize={13} mt={0.5}>
                  Choose how many units you want to purchase.
                </Typography>

                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  // alignItems={{ xs: "flex-start", sm: "center" }}
                  sx={{
                    alignItems: { xs: "flex-start", sm: "center" },
                  }}
                  mt={3}
                >
                  <Stack
                    direction="row"
                    // alignItems="center"

                    sx={{
                      border: "1px solid #cbd5e1",
                      borderRadius: 2,
                      width: "fit-content",
                      maxWidth: "100%",
                      alignItems: "center",
                      overflow: "hidden",
                    }}
                  >
                    <IconButton
                      disabled={quantity <= 1 || stock <= 0}
                      onClick={() => handleQuantityChange(quantity - 1)}
                      sx={{ borderRadius: 0 }}
                      aria-label="Decrease quantity"
                    >
                      <RemoveIcon />
                    </IconButton>

                    <TextField
                      type="number"
                      value={inputQuantity}
                      onChange={(event) =>
                        handleInputChange(event.target.value)
                      }
                      onBlur={handleAddQuantity}
                      size="small"
                      disabled={stock <= 0}
                      sx={{
                        width: 85,
                        "& fieldset": {
                          border: "none",
                        },
                        "& input": {
                          textAlign: "center",
                          fontWeight: 800,
                        },
                      }}
                      slotProps={{
                        htmlInput: {
                          min: 1,
                          max: stock,
                          step: 1,
                          "aria-label": "Product quantity",
                        },
                      }}
                    />

                    <IconButton
                      disabled={quantity >= stock || stock <= 0}
                      onClick={() => handleQuantityChange(quantity + 1)}
                      sx={{ borderRadius: 0 }}
                      aria-label="Increase quantity"
                    >
                      <AddIcon />
                    </IconButton>
                  </Stack>

                  <Button
                    variant="contained"
                    startIcon={<ShoppingBagIcon />}
                    onClick={handleAddQuantity}
                    disabled={stock <= 0}
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: 800,
                      bgcolor: "#4f46e5",
                      boxShadow: "0 6px 15px rgba(79,70,229,0.2)",
                      "&:hover": {
                        bgcolor: "#3730a3",
                      },
                    }}
                  >
                    Update Quantity
                  </Button>
                </Stack>

                <Typography color="text.secondary" fontSize={12} mt={2}>
                  Maximum available quantity: {stock} units
                </Typography>

                {stock <= 0 && (
                  <Chip
                    label="Currently Out of Stock"
                    color="error"
                    sx={{ mt: 2 }}
                  />
                )}
              </Paper>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 4.5 }}>
            <Stack spacing={3}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 4,
                  border: "1px solid #e5eaf2",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <Chip
                  label="PRODUCT IMAGE"
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 18,
                    left: 18,
                    zIndex: 1,
                    bgcolor: "#eef2ff",
                    color: "#4338ca",
                    fontWeight: 800,
                    fontSize: 10,
                  }}
                />

                <Box
                  sx={{
                    height: { xs: 260, sm: 340 },
                    mt: 2,
                    bgcolor: "#f8fafc",
                    borderRadius: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    border: "1px solid #edf0f5",
                  }}
                >
                  {imageUrl ? (
                    <Box
                      component="img"
                      src={imageUrl}
                      alt={product.productName || "Product"}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        p: 2,
                        transition: "transform 0.35s ease",
                        "&:hover": {
                          transform: "scale(1.06)",
                        },
                      }}
                    />
                  ) : (
                    <Stack
                      sx={{
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      spacing={1}
                    >
                      <ShoppingBagIcon
                        sx={{ fontSize: 55, color: "#cbd5e1" }}
                      />

                      <Typography color="text.secondary">
                        No Product Image
                      </Typography>
                    </Stack>
                  )}
                </Box>

                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="#172554"
                  mt={2}
                >
                  {product.productName}
                </Typography>

                <Typography
                  color="text.secondary"
                  fontSize={12}
                  mt={0.5}
                  sx={{ wordBreak: "break-word" }}
                >
                  {imagePath
                    ? String(imagePath).split("/").pop()
                    : "No image uploaded"}
                </Typography>
              </Paper>

              <PriceSummary
                price={product.price}
                quantity={quantity}
                tax={18}
                productId={product._id}
              />
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Drawers1>
  );
}
