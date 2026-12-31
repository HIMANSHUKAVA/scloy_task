
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";

import { useNavigate, useParams } from "react-router-dom";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

const primary = "#6366f1";
const dark = "#111827";
const muted = "#64748b";

const API_URL = import.meta.env.VITE_API_URL;

export default function Editproduct() {
  const { t } = useTranslation();

  const [product, setProduct] = useState({});
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { id } = useParams();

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
      placeholder: "enterProductDescription",
    },
    {
      name: "price",
      label: "priceRupees",
      type: "number",
      size: 6,
      placeholder: "enterPrice",
    },
    {
      name: "stock",
      label: "stockQuantity",
      type: "number",
      size: 6,
      placeholder: "enterStockQuantity",
    },
  ];

  // Fetch Product
  const fetchProduct = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get(
        `/view/product/admin/single-product/${id}`
      );

      setProduct(res.data.data || {});
    } catch (er) {
      Swal.fire({
        title: t("error"),
        text:
          er.response?.data?.message ||
          t("unableToFetchProductDetails"),
        icon: "error",
        confirmButtonColor: primary,
      });
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // Image Preview
  const imagePreview = useMemo(() => {
    if (product.productImage instanceof File) {
      return URL.createObjectURL(product.productImage);
    }

    if (product.productImage) {
      return `${API_URL.replace(/\/$/, "")}${product.productImage}`;
    }

    return null;
  }, [product.productImage]);

  useEffect(() => {
    return () => {
      if (product.productImage instanceof File && imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview, product.productImage]);

  // Field Change
  const handleFieldChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Image Change
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      Swal.fire({
        title: t("invalidImage"),
        text: t("onlyJpgPngWebpAllowed"),
        icon: "warning",
        confirmButtonColor: primary,
      });

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      Swal.fire({
        title: t("imageTooLarge"),
        text: t("imageSizeMustBeBelow5Mb"),
        icon: "warning",
        confirmButtonColor: primary,
      });

      e.target.value = "";
      return;
    }

    setProduct((prev) => ({
      ...prev,
      productImage: file,
    }));

    e.target.value = "";
  };

  // Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !product.productName?.trim() ||
      product.productName.trim().length < 3
    ) {
      Swal.fire({
        title: t("invalidProductName"),
        text: t("productNameMinimum3Characters"),
        icon: "warning",
        confirmButtonColor: primary,
      });
      return;
    }

    if (!product.sku?.trim()) {
      Swal.fire({
        title: t("invalidSku"),
        text: t("skuRequired"),
        icon: "warning",
        confirmButtonColor: primary,
      });
      return;
    }

    if (
      product.price === "" ||
      product.price === undefined ||
      Number(product.price) <= 0 ||
      !Number.isFinite(Number(product.price))
    ) {
      Swal.fire({
        title: t("invalidPrice"),
        text: t("enterValidPrice"),
        icon: "warning",
        confirmButtonColor: primary,
      });
      return;
    }

    if (
      product.stock === "" ||
      product.stock === undefined ||
      !Number.isInteger(Number(product.stock)) ||
      Number(product.stock) < 0
    ) {
      Swal.fire({
        title: t("invalidStock"),
        text: t("enterValidStockQuantity"),
        icon: "warning",
        confirmButtonColor: primary,
      });
      return;
    }

    const result = await Swal.fire({
      title: t("areYouSure"),
      text: t("doYouWantToUpdateProduct"),
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: primary,
      cancelButtonColor: "#d33",
      confirmButtonText: t("yesUpdate"),
      cancelButtonText: t("cancel"),
    });

    if (!result.isConfirmed) return;

    try {
      Swal.fire({
        title: t("updatingProduct"),
        text: t("pleaseWait"),
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const formData = new FormData();

      formData.append("productName", product.productName);
      formData.append("sku", product.sku);
      formData.append("description", product.description || "");
      formData.append("price", product.price);
      formData.append("stock", product.stock);

      if (product.productImage instanceof File) {
        formData.append("productImage", product.productImage);
      }

      const res = await api.put(
        `/view/updateproductbyid/${id}`,
        formData
      );

      await Swal.fire({
        title: t("updated"),
        text: res.data.message || t("productUpdatedSuccessfully"),
        icon: "success",
        confirmButtonColor: primary,
      });

      navigate("/admin/view-product");
    } catch (er) {
      Swal.fire({
        title: t("updateFailed"),
        text:
          er.response?.data?.message ||
          t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#d33",
      });
    }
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

  if (loading) {
    return (
      <AdminDrawer>
        <Box
          sx={{
            minHeight: "100vh",
            background: "#f4f6fb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography color="text.secondary" fontWeight={600}>
            {t("loadingProductDetails")}
          </Typography>
        </Box>
      </AdminDrawer>
    );
  }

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
            { label: t("editProducts") },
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
                {t("editProduct")}
              </Typography>

              <Typography variant="body2" color={muted} sx={{ mt: 0.5 }}>
                {t("updateManageExistingProductDetails")}
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<EditIcon />}
            label={t("productEditing")}
            sx={{
              backgroundColor: "#eef2ff",
              color: "#4f46e5",
              fontWeight: 700,
              borderRadius: 2,
              height: 36,
              "& .MuiChip-icon": {
                color: primary,
              },
            }}
          />
        </Stack>

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3} sx={{ alignItems: "flex-start" }}>
            {/* Edit Form */}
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
                        {t("modifyProductInformationBelow")}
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
                          placeholder={t(field.placeholder)}
                          type={field.type}
                          name={field.name}
                          value={product[field.name] ?? ""}
                          onChange={handleFieldChange}
                          sx={inputSx}
                          multiline={field.name === "description"}
                          minRows={
                            field.name === "description" ? 3 : undefined
                          }
                          slotProps={{
                            inputLabel: {
                              shrink: true,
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
                      {t("changeProductImage")}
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
                        borderColor: "#c7d2fe",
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
                      {product.productImage instanceof File
                        ? product.productImage.name
                        : t("chooseNewProductImage")}

                      <input
                        hidden
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                      />
                    </Button>

                    <Typography
                      variant="caption"
                      color={muted}
                      sx={{ mt: 1, display: "block" }}
                    >
                      {t("keepExistingImageHint")}
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 3, borderColor: "#edf0f5" }} />

                  {/* Update Button */}
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                    sx={{ justifyContent: "flex-end" }}
                  >
                    <Button
                      variant="outlined"
                      onClick={() => navigate("/admin/view-product")}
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
                      {t("cancel")}
                    </Button>

                    <Button
                      variant="contained"
                      startIcon={<EditIcon />}
                      type="submit"
                      sx={{
                        borderRadius: 2.5,
                        px: 3.5,
                        py: 1.2,
                        background: "linear-gradient(135deg, #6366f1, #4f46e5)",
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
                      {t("updateProduct")}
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
                        {t("changesAppearInstantly")}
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
                    {imagePreview ? (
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
                          {t("productImageNotAvailable")}
                        </Typography>
                      </Stack>
                    )}
                  </Box>

                  <Box sx={{ mt: 2.5 }}>
                    <Typography variant="h6" fontWeight={800} color={dark}>
                      {product.productName || t("productName")}
                    </Typography>

                    <Typography variant="body2" color={muted} sx={{ mt: 0.7 }}>
                      {t("sku")}: {product.sku || t("sku")}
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
                        label={`${product.stock ?? "0"} ${t("units")}`}
                        sx={{
                          backgroundColor: "#eef2ff",
                          color: "#4f46e5",
                          fontWeight: 700,
                          "& .MuiChip-icon": {
                            color: primary,
                          },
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
                      {product.description ||
                        t("productDescriptionWillAppearHere")}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </AdminDrawer>
  );
}
