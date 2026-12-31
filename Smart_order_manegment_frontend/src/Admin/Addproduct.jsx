
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";

import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import SettingsIcon from "@mui/icons-material/Settings";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";

import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

const primary = "#6366f1";
const dark = "#111827";
const muted = "#64748b";

export default function Addproduct() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const initialProduct = {
    productName: "",
    sku: "",
    price: "",
    stock: "",
    description: "",
    productImage: null,
  };

  const [product, setProduct] = useState(initialProduct);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const productFields = [
    {
      name: "productName",
      label: "productName",
      type: "text",
      size: 6,
      placeholder: "enterProductName",
    },
    {
      name: "sku",
      label: "sku",
      type: "text",
      size: 6,
      placeholder: "enterSku",
    },
    {
      name: "description",
      label: "shortDescription",
      type: "text",
      size: 12,
      placeholder: "writeProductDescription",
    },
    {
      name: "price",
      label: "priceRupee",
      type: "number",
      size: 6,
      placeholder: "enterPrice",
    },
    {
      name: "stock",
      label: "stockQuantity",
      type: "number",
      size: 6,
      placeholder: "enterAvailableStock",
    },
  ];

  // Image preview
  const imagePreview = useMemo(() => {
    if (!product.productImage) return "";
    return URL.createObjectURL(product.productImage);
  }, [product.productImage]);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Reset form
  const handlreset = () => {
    setProduct(initialProduct);
    setErrors({});
  };

  // Validation
  const validateProduct = () => {
    const validationErrors = {};

    if (!product.productName.trim()) {
      validationErrors.productName = t("productNameRequired");
    } else if (product.productName.trim().length < 3) {
      validationErrors.productName = t("minimumThreeCharacters");
    }

    if (!product.sku.trim()) {
      validationErrors.sku = t("skuRequired");
    }

    if (!product.price || Number(product.price) <= 0) {
      validationErrors.price = t("validPriceRequired");
    }

    if (
      product.stock === "" ||
      !Number.isInteger(Number(product.stock)) ||
      Number(product.stock) < 0
    ) {
      validationErrors.stock = t("validStockRequired");
    }

    if (!product.productImage) {
      validationErrors.productImage = t("productImageRequired");
    } else {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(product.productImage.type)) {
        validationErrors.productImage = t("allowedImageFormats");
      } else if (product.productImage.size > 5 * 1024 * 1024) {
        validationErrors.productImage = t("imageSizeLimit");
      }
    }

    return validationErrors;
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateProduct();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const formData = new FormData();

    formData.append("productName", product.productName);
    formData.append("sku", product.sku);
    formData.append("description", product.description);
    formData.append("price", product.price);
    formData.append("stock", product.stock);
    formData.append("productImage", product.productImage);

    setLoading(true);

    Swal.fire({
      title: t("addingProduct"),
      text: t("pleaseWaitProductAdding"),
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const res = await api.post("/view/addproduct", formData);

      Swal.fire({
        title: t("success"),
        text: res.data.message || t("productAddedSuccessfully"),
        icon: "success",
        confirmButtonColor: primary,
      });

      navigate("/admin/view-product");
    } catch (er) {
      Swal.fire({
        title: t("error"),
        text: er.response?.data?.message || t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#d33",
      });
    } finally {
      setLoading(false);
    }
  };

  // Image change
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      setProduct((prev) => ({
        ...prev,
        productImage: file,
      }));

      setErrors((prev) => ({
        ...prev,
        productImage: "",
      }));
    }

    e.target.value = "";
  };

  // Input change
  const handleFieldChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2.5,
      backgroundColor: "#f8fafc",
      "& fieldset": {
        borderColor: "#e2e8f0",
      },
      "&:hover fieldset": {
        borderColor: "#a5b4fc",
      },
      "&.Mui-focused fieldset": {
        borderColor: primary,
        borderWidth: 1.5,
      },
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: primary,
    },
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          background: "#f4f6fb",
          px: { xs: 2, sm: 3, md: 4 },
          pt: { xs: 3, md: 4 },
          pb: 5,
        }}
      >
        <PageHeader
          backPath="/admin/view-product"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("productView"), path: "/admin/view-product" },
            { label: t("addProduct") },
          ]}
        />

        {/* Page Heading */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            mb: 4,
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 58,
                height: 58,
                borderRadius: 3,
                background: "linear-gradient(135deg, #6366f1, #4338ca)",
                boxShadow: "0 8px 20px rgba(99,102,241,0.25)",
              }}
            >
              <ShoppingBagIcon sx={{ fontSize: 29 }} />
            </Avatar>

            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                color={dark}
                letterSpacing="-0.5px"
              >
                {t("addNewProduct")}
              </Typography>

              <Typography variant="body2" color={muted} sx={{ mt: 0.5 }}>
                {t("manageProductsDescription")}
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<Inventory2OutlinedIcon />}
            label={t("productManagement")}
            sx={{
              backgroundColor: "#eef2ff",
              color: "#4f46e5",
              fontWeight: 700,
              borderRadius: 2,
              height: 36,
              "& .MuiChip-icon": { color: "#6366f1" },
            }}
          />
        </Stack>

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
            {/* Product Form */}
            <Grid size={{ xs: 12, lg: 7.5 }}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: "1px solid #e8ebf3",
                  overflow: "hidden",
                  boxShadow: "0 8px 30px rgba(15,23,42,0.04)",
                }}
              >
                <Box sx={{ p: { xs: 2.5, sm: 3.5 } }}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Avatar
                      sx={{
                        width: 42,
                        height: 42,
                        borderRadius: 2.5,
                        backgroundColor: "#eef2ff",
                        color: primary,
                      }}
                    >
                      <SettingsIcon />
                    </Avatar>

                    <Box>
                      <Typography fontWeight={800} color={dark}>
                        {t("productInformation")}
                      </Typography>

                      <Typography variant="caption" color={muted}>
                        {t("enterBasicProductDetails")}
                      </Typography>
                    </Box>
                  </Stack>

                  <Divider sx={{ my: 3, borderColor: "#edf0f5" }} />

                  <Grid container spacing={2.5}>
                    {productFields.map((field) => (
                      <Grid
                        key={field.name}
                        size={{ xs: 12, sm: field.size }}
                      >
                        <TextField
                          fullWidth
                          label={t(field.label)}
                          type={field.type}
                          placeholder={t(field.placeholder)}
                          name={field.name}
                          value={product[field.name]}
                          error={Boolean(errors[field.name])}
                          helperText={errors[field.name] || ""}
                          onChange={handleFieldChange}
                          sx={inputSx}
                          slotProps={{
                            inputLabel: {
                              shrink:
                                field.type === "number" ? true : undefined,
                            },
                            htmlInput:
                              field.type === "number"
                                ? {
                                    min:
                                      field.name === "stock" ? 0 : undefined,
                                    step:
                                      field.name === "stock" ? 1 : "any",
                                  }
                                : {},
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>

                  {/* Image Upload */}
                  <Box sx={{ mt: 3 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color={dark}
                      sx={{ mb: 1.2 }}
                    >
                      {t("productImage")}
                    </Typography>

                    <Button
                      component="label"
                      fullWidth
                      variant="outlined"
                      startIcon={<CloudUploadOutlinedIcon />}
                      sx={{
                        height: 58,
                        borderRadius: 2.5,
                        borderStyle: "dashed",
                        borderWidth: 1.5,
                        borderColor: errors.productImage
                          ? "#ef4444"
                          : "#c7d2fe",
                        backgroundColor: "#f8faff",
                        color: primary,
                        fontWeight: 700,
                        textTransform: "none",
                        "&:hover": {
                          borderWidth: 1.5,
                          borderColor: primary,
                          backgroundColor: "#eef2ff",
                        },
                      }}
                    >
                      {product.productImage
                        ? product.productImage.name
                        : t("chooseProductImage")}

                      <input
                        hidden
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                      />
                    </Button>

                    {errors.productImage && (
                      <Typography
                        color="error"
                        variant="caption"
                        sx={{ mt: 0.5, display: "block" }}
                      >
                        {errors.productImage}
                      </Typography>
                    )}

                    <Typography
                      variant="caption"
                      color={muted}
                      sx={{ mt: 1, display: "block" }}
                    >
                      {t("maximumImageSize")}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 3, borderColor: "#edf0f5" }} />

                  {/* Buttons */}
                  <Stack
                    direction={{ xs: "column-reverse", sm: "row" }}
                    spacing={1.5}
                    sx={{ justifyContent: "flex-end" }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<RestartAltIcon />}
                      onClick={handlreset}
                      disabled={loading}
                      sx={{
                        borderRadius: 2.5,
                        px: 3,
                        py: 1.2,
                        borderColor: "#cbd5e1",
                        color: "#475569",
                        fontWeight: 700,
                        textTransform: "none",
                      }}
                    >
                      {t("resetForm")}
                    </Button>

                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      type="submit"
                      disabled={loading}
                      sx={{
                        borderRadius: 2.5,
                        px: 3.5,
                        py: 1.2,
                        background:
                          "linear-gradient(135deg, #6366f1, #4f46e5)",
                        fontWeight: 700,
                        textTransform: "none",
                        boxShadow: "0 6px 16px rgba(99,102,241,0.25)",
                        "&:hover": {
                          background:
                            "linear-gradient(135deg, #4f46e5, #4338ca)",
                          boxShadow: "0 8px 20px rgba(99,102,241,0.35)",
                        },
                      }}
                    >
                      {loading ? t("processing") : t("addProduct")}
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Grid>

            {/* Live Preview */}
            <Grid size={{ xs: 12, lg: 4.5 }}>
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 4,
                  border: "1px solid #e8ebf3",
                  overflow: "hidden",
                  boxShadow: "0 8px 30px rgba(15,23,42,0.04)",
                  position: "sticky",
                  top: 24,
                }}
              >
                <Box
                  sx={{
                    px: 3,
                    py: 2.5,
                    background: "linear-gradient(135deg, #111827, #1e293b)",
                    color: "white",
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{ alignItems: "center" }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: "rgba(255,255,255,0.12)",
                        color: "white",
                        borderRadius: 2,
                      }}
                    >
                      <VisibilityIcon />
                    </Avatar>

                    <Box>
                      <Typography fontWeight={800}>
                        {t("livePreview")}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#cbd5e1" }}>
                        {t("previewProductCard")}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>

                <Box sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      height: 250,
                      borderRadius: 3,
                      backgroundColor: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {product.productImage ? (
                      <img
                        src={imagePreview}
                        alt={t("productPreview")}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          padding: "15px",
                        }}
                      />
                    ) : (
                      <Stack sx={{ alignItems: "center" }} spacing={1}>
                        <ImageOutlinedIcon
                          sx={{ fontSize: 55, color: "#94a3b8" }}
                        />

                        <Typography variant="body2" color="text.secondary">
                          {t("productImageWillAppear")}
                        </Typography>
                      </Stack>
                    )}
                  </Box>

                  <Box sx={{ mt: 2.5 }}>
                    <Typography variant="h6" fontWeight={800} color={dark}>
                      {product.productName || t("productName")}
                    </Typography>

                    <Typography variant="body2" color={muted} sx={{ mt: 0.7 }}>
                      {t("sku")}: {product.sku || "SKU"}
                    </Typography>

                    <Typography
                      variant="h4"
                      fontWeight={800}
                      color={primary}
                      sx={{ mt: 2 }}
                    >
                      ₹{product.price || "0"}
                    </Typography>

                    <Divider sx={{ my: 2, borderColor: "#edf0f5" }} />

                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color={muted}
                        fontWeight={600}
                      >
                        {t("availableStock")}
                      </Typography>

                      <Chip
                        size="small"
                        icon={<Inventory2OutlinedIcon />}
                        label={`${product.stock || "0"} ${t("units")}`}
                        sx={{
                          backgroundColor: "#eef2ff",
                          color: "#4f46e5",
                          fontWeight: 700,
                          "& .MuiChip-icon": { color: "#6366f1" },
                        }}
                      />
                    </Stack>

                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      sx={{ mt: 2, color: dark }}
                    >
                      {t("description")}
                    </Typography>

                    <Typography
                      variant="body2"
                      color={muted}
                      sx={{
                        mt: 0.7,
                        lineHeight: 1.7,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {product.description || t("productDescriptionPlaceholder")}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              {/* Product Tip */}
              <Paper
                elevation={0}
                sx={{
                  mt: 2,
                  p: 2.5,
                  borderRadius: 3,
                  border: "1px solid #e8ebf3",
                  backgroundColor: "#eef2ff",
                }}
              >
                <Typography
                  variant="subtitle2"
                  fontWeight={800}
                  color="#4338ca"
                >
                  {t("productSetupTip")}
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mt: 0.7,
                    color: "#475569",
                    lineHeight: 1.7,
                  }}
                >
                  {t("productSetupTipDescription")}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </AdminDrawer>
  );
}
