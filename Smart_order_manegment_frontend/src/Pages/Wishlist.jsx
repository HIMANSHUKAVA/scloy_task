
import React, { useEffect, useState } from "react";

import Drawers1 from "../Component/Drawers1";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";

import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import FavoriteIcon from "@mui/icons-material/Favorite";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import Swal from "sweetalert2";

export default function Wishlist() {
  const { t } = useTranslation();

  const [wishlist, setwishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const api_url = import.meta.env.VITE_API_URL;

  // Fetch Wishlist
  useEffect(() => {
    let isMounted = true;

    const fetchWishlist = async () => {
      try {
        const res = await api.get(`/wish/user/viewlist`);

        if (isMounted) {
          setwishlist(res.data.deta || []);
        }
      } catch (error) {
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      isMounted = false;
    };
  }, [api_url]);

  // Delete Wishlist
  const HandlDeletewishlist = (id) => {
    Swal.fire({
      title: t("areYouSure"),
      text: t("removeWishlistConfirmation"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: t("yesRemoveIt"),
      cancelButtonText: t("cancel"),
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await api.delete(`/wish/user/delete-wish/${id}`);

          setwishlist((prev) => prev.filter((item) => item._id !== id));

          // Update Drawer Wishlist Badge Instantly
          window.dispatchEvent(new Event("wishlistUpdated"));

          Swal.fire({
            title: t("removed"),
            text:
              res.data.message || t("wishlistProductRemoved"),
            icon: "success",
            timer: 2000,
            showConfirmButton: false,
          });
        } catch (error) {
          Swal.fire({
            title: t("error"),
            text:
              error.response?.data?.message ||
              t("somethingWentWrong"),
            icon: "error",
            confirmButtonColor: "#d33",
          });
        }
      }
    });
  };

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${api_url?.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
  };

  // Loading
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

  return (
    <Drawers1>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f7fb",
          pt: 11,
          px: { xs: 2, sm: 3, md: 4 },
          pb: 5,
        }}
      >
        <PageHeader
          backPath="/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/home" },
            { label: t("wishlist") },
          ]}
        />

        {/* HEADER */}
        <Box sx={{ mb: 4 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
            }}
            spacing={2}
          >
            <Stack
              direction="row"
              sx={{ alignItems: "center" }}
              spacing={1.5}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2.5,
                  bgcolor: "#ffe5e9",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <FavoriteIcon sx={{ color: "#e53950", fontSize: 27 }} />
              </Box>

              <Box>
                <Typography
                  variant="h4"
                  fontWeight={800}
                  color="#172033"
                  sx={{ fontSize: { xs: 25, sm: 30 } }}
                >
                  {t("myWishlist")}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {t("favouriteProductsDescription")}
                </Typography>
              </Box>
            </Stack>

            <Chip
              icon={<FavoriteIcon />}
              label={t("savedProductsCount", {
                count: wishlist.length,
              })}
              sx={{
                bgcolor: "#fff",
                color: "#e53950",
                fontWeight: 700,
                border: "1px solid #f2d6dc",
                px: 1,
                py: 2.3,
                "& .MuiChip-icon": {
                  color: "#e53950",
                },
              }}
            />
          </Stack>
        </Box>

        <Divider sx={{ mb: 3, borderColor: "#e6eaf0" }} />

        {/* PRODUCT GRID */}
        {wishlist.length > 0 ? (
          <Grid container spacing={3}>
            {wishlist.map((item) => (
              <Grid
                key={item._id}
                size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
              >
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: 3,
                    bgcolor: "#fff",
                    overflow: "hidden",
                    border: "1px solid #edf0f5",
                    boxShadow: "0 3px 15px rgba(20,35,60,0.04)",
                    display: "flex",
                    flexDirection: "column",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-7px)",
                      boxShadow: "0 12px 28px rgba(20,35,60,0.12)",
                    },
                  }}
                >
                  {/* IMAGE SECTION */}
                  <Box
                    sx={{
                      position: "relative",
                      bgcolor: "#f8f9fc",
                      p: 2,
                    }}
                  >
                    <CardMedia
                      component="img"
                      image={getImageUrl(item.productImage)}
                      alt={item.productName || t("product")}
                      sx={{
                        height: 200,
                        objectFit: "contain",
                        mixBlendMode: "multiply",
                      }}
                    />

                    <IconButton
                      size="small"
                      aria-label={t("removeProductFromWishlist", {
                        product: item.productName || t("product"),
                      })}
                      sx={{
                        position: "absolute",
                        top: 14,
                        right: 14,
                        bgcolor: "#fff",
                        color: "#e53950",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                        "&:hover": {
                          bgcolor: "#ffe5e9",
                        },
                      }}
                      onClick={() => HandlDeletewishlist(item._id)}
                    >
                      <FavoriteIcon fontSize="small" />
                    </IconButton>

                    <Chip
                      label={
                        item.stock > 0
                          ? t("available")
                          : t("soldOut")
                      }
                      size="small"
                      color={item.stock > 0 ? "success" : "error"}
                      sx={{
                        position: "absolute",
                        bottom: 12,
                        left: 12,
                        fontWeight: 700,
                        bgcolor: item.stock > 0 ? "#e5f7ed" : "#ffebee",
                        color: item.stock > 0 ? "#16834a" : "#d32f2f",
                      }}
                    />
                  </Box>

                  {/* PRODUCT DETAILS */}
                  <CardContent
                    sx={{
                      px: 2.2,
                      pt: 2.2,
                      flexGrow: 1,
                    }}
                  >
                    <Typography
                      variant="h6"
                      fontWeight={750}
                      color="#202b40"
                      noWrap
                      sx={{ fontSize: "17px" }}
                    >
                      {item.productName}
                    </Typography>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: "block",
                        mt: 0.5,
                      }}
                    >
                      {t("productSku")}: {item.sku || "N/A"}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mt: 1.5,
                        lineHeight: 1.6,
                        minHeight: 44,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {item.description || t("noDescriptionAvailable")}
                    </Typography>

                    <Divider sx={{ my: 1.8 }} />

                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                      spacing={1}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="caption" color="text.secondary">
                          {t("price")}
                        </Typography>

                        <Typography
                          variant="h5"
                          fontWeight={800}
                          color="#253b80"
                        >
                          ₹{Number(item.price || 0).toLocaleString("en-IN")}
                        </Typography>
                      </Box>

                      <Chip
                        size="small"
                        label={
                          item.stock > 0
                            ? t("stockLeft", { count: item.stock })
                            : t("unavailable")
                        }
                        variant="outlined"
                        color={item.stock > 0 ? "success" : "error"}
                      />
                    </Stack>
                  </CardContent>

                  {/* ACTIONS */}
                  <CardActions
                    sx={{
                      px: 2.2,
                      pb: 2.2,
                      pt: 0,
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      width="100%"
                      sx={{ alignItems: "center" }}
                    >
                      <IconButton
                        color="error"
                        aria-label={t("deleteProductFromWishlist", {
                          product: item.productName || t("product"),
                        })}
                        sx={{
                          border: "1px solid #ffcdd2",
                          borderRadius: 2,
                          "&:hover": {
                            bgcolor: "#ffebee",
                          },
                        }}
                        onClick={() => HandlDeletewishlist(item._id)}
                      >
                        <DeleteOutlineOutlinedIcon />
                      </IconButton>
                    </Stack>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          /* EMPTY WISHLIST */
          <Box
            sx={{
              minHeight: 400,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              bgcolor: "#fff",
              borderRadius: 4,
              border: "1px solid #edf0f5",
              px: 2,
            }}
          >
            <Box
              sx={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                bgcolor: "#ffecef",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              <FavoriteIcon sx={{ fontSize: 50, color: "#e53950" }} />
            </Box>

            <Typography variant="h5" fontWeight={800} color="#202b40">
              {t("wishlistEmpty")}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                mt: 1,
                maxWidth: 350,
              }}
            >
              {t("wishlistEmptyDescription")}
            </Typography>
          </Box>
        )}
      </Box>
    </Drawers1>
  );
}
