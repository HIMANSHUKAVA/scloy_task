
import React, { useEffect, useState } from "react";
import axios from "axios";

import Drawers1 from "../Component/Drawers1";
import PageHeader from "../ReuseComponent/PageHeader";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardMedia from "@mui/material/CardMedia";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Divider from "@mui/material/Divider";
import Rating from "@mui/material/Rating";

import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function ViewProduct() {
  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);

  // Product-wise rating data
  const [ratings, setRatings] = useState({});

  const navigate = useNavigate();
  const location = useLocation();

  const api_url = import.meta.env.VITE_API_URL;
  const from = location.state?.from;

  // Fetch Products
  useEffect(() => {
    axios
      .get(`${api_url}/view/product/user/getdeta`, {
        withCredentials: true,
      })
      .then((re) => {
        setdeta(re.data.data || []);
      })
      .catch((er) => {
        // console.log(er);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Fetch Product Reviews / Ratings
  useEffect(() => {
    if (deta.length === 0) return;

    const FetchAllProductRatings = async () => {
      const ratingData = {};

      await Promise.all(
        deta.map(async (item) => {
          try {
            const res = await axios.get(
              `${api_url}/rating/product/${item._id}?page=1&limit=5`,
              {
                withCredentials: true,
              }
            );

            const data = res.data.data;

            ratingData[item._id] = {
              averageRating: Number(data?.averageRating) || 0,
              totalreview: Number(data?.totalreview ?? data?.totalReviews) || 0,
            };
          } catch (error) {
            // console.log(
//               `Rating fetch failed for product ${item._id}:`,
//               error
//             );

            ratingData[item._id] = {
              averageRating: 0,
              totalreview: 0,
            };
          }
        })
      );

      setRatings(ratingData);
    };

    FetchAllProductRatings();
  }, [deta, api_url]);

  // Add To Wishlist
  const HandleAddWishlist = (id) => {
    axios
      .post(
        `${api_url}/wish/user/add-wish/${id}`,
        {},
        {
          withCredentials: true,
        }
      )
      .then((res) => {
        Swal.fire({
          title: "Added to Wishlist!",
          text: res.data.message || "Product added successfully.",
          icon: "success",
          timer: 1800,
          showConfirmButton: false,
        });
      })
      .catch((er) => {
        Swal.fire({
          title: "Oops!",
          text:
            er.response?.data?.message ||
            "Unable to add product to wishlist.",
          icon: "error",
          confirmButtonColor: "#4f46e5",
        });
      });
  };

  // Add To Cart
  const HandleAddCart = (id) => {
    axios
      .post(
        `${api_url}/cart/user/${id}`,
        {},
        {
          withCredentials: true,
        }
      )
      .then((res) => {
        Swal.fire({
          title: "Added to Cart!",
          text: res.data.message || "Product added to cart successfully.",
          icon: "success",
          timer: 1800,
          showConfirmButton: false,
        });
      })
      .catch((er) => {
        Swal.fire({
          title: "Error!",
          text:
            er.response?.data?.message ||
            "Unable to add product to cart.",
          icon: "error",
          confirmButtonColor: "#4f46e5",
        });
      });
  };

  return (
    <Drawers1>
      <Box
        sx={{
          width: "100%",
          maxWidth: 1500,
          mx: "auto",
          mt: { xs: 2, sm: 3, md: 5 },
          px: { xs: 1.5, sm: 2.5, md: 3 },
          pb: 4,
          boxSizing: "border-box",
        }}
      >
        <PageHeader
          backPath={
            from === "dashboard"
              ? "/home"
              : from === "about"
                ? "/about"
                : "/home"
          }
          breadcrumbs={
            from === "dashboard"
              ? [
                  { label: "Dashboard", path: "/home" },
                  { label: "View Products" },
                ]
              : from === "about"
                ? [
                    { label: "Dashboard", path: "/home" },
                    { label: "About", path: "/about" },
                    { label: "View Products" },
                  ]
                : [
                    { label: "Dashboard", path: "/home" },
                    { label: "Products" },
                    { label: "View Products" },
                  ]
          }
        />

        {/* Page Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            flexWrap: "wrap",
            gap: 2,
            mb: { xs: 2.5, md: 3.5 },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "#172033",
                fontSize: { xs: 21, sm: 24 },
                mb: 0.7,
              }}
            >
              Explore Products
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: 12, sm: 14 },
                color: "#8490a5",
                lineHeight: 1.6,
              }}
            >
              Discover our collection and find something you love.
            </Typography>
          </Box>

          <Chip
            icon={<Inventory2OutlinedIcon />}
            label={`${deta.length} Products`}
            sx={{
              height: 38,
              px: 1,
              borderRadius: 2.5,
              fontWeight: 700,
              color: "#4338ca",
              bgcolor: "#eef2ff",
              border: "1px solid #c7d2fe",
              "& .MuiChip-icon": {
                color: "#4f46e5",
              },
            }}
          />
        </Box>

        {/* Product Banner */}
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: { xs: 2.5, sm: 4 },
            p: { xs: 2.5, sm: 3, md: 3.5 },
            mb: { xs: 3, md: 4 },
            color: "#fff",
            background:
              "linear-gradient(110deg, #1e1b4b 0%, #3730a3 60%, #6366f1 100%)",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: { xs: 130, sm: 190 },
              height: { xs: 130, sm: 190 },
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.15)",
              right: { xs: -25, sm: -30 },
              top: { xs: -75, sm: -100 },
            }}
          />

          <Stack
            direction="row"
            spacing={{ xs: 1.5, sm: 2 }}
            sx={{
              position: "relative",
              zIndex: 1,
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                width: { xs: 44, sm: 52 },
                height: { xs: 44, sm: 52 },
                flexShrink: 0,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(255,255,255,0.15)",
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: { xs: 25, sm: 29 } }} />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: { xs: 16, sm: 20 },
                  fontWeight: 800,
                }}
              >
                Our Product Collection
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 11, sm: 13 },
                  color: "#e0e7ff",
                  mt: 0.3,
                }}
              >
                Quality products, all in one place.
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Loading */}
        {loading ? (
          <Box
            sx={{
              minHeight: "45vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <CircularProgress
              size={42}
              thickness={4}
              sx={{ color: "#4f46e5" }}
            />

            <Typography sx={{ color: "#8490a5", fontSize: 14 }}>
              Loading products...
            </Typography>
          </Box>
        ) : deta.length === 0 ? (
          /* Empty State */
          <Box
            sx={{
              textAlign: "center",
              py: { xs: 6, sm: 9 },
              px: 2,
              bgcolor: "#fff",
              borderRadius: 4,
              border: "1px solid #e9edf5",
            }}
          >
            <Box
              sx={{
                width: 85,
                height: 85,
                mx: "auto",
                mb: 2,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: "#eef2ff",
                color: "#6366f1",
              }}
            >
              <ShoppingBagOutlinedIcon sx={{ fontSize: 42 }} />
            </Box>

            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "#172033",
                fontSize: { xs: 19, sm: 24 },
              }}
            >
              No Products Found
            </Typography>

            <Typography
              sx={{
                fontSize: 14,
                color: "#94a3b8",
                mt: 1,
              }}
            >
              Products will appear here when they become available.
            </Typography>
          </Box>
        ) : (
          /* Product Cards */
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            {deta.map((item) => {
              const productRating = ratings[item._id];
              const averageRating = productRating?.averageRating || 0;
              const totalreview = productRating?.totalreview || 0;

              return (
                <Grid key={item._id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <Card
                    elevation={0}
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: { xs: 2.5, sm: 3.5 },
                      overflow: "hidden",
                      bgcolor: "#fff",
                      border: "1px solid #e9edf5",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: {
                          xs: "none",
                          md: "translateY(-6px)",
                        },
                        borderColor: "#c7d2fe",
                        boxShadow: {
                          xs: "none",
                          md: "0 15px 35px rgba(30,41,59,0.10)",
                        },
                      },
                    }}
                  >
                    {/* Product Image */}
                    <Box
                      sx={{
                        position: "relative",
                        p: { xs: 1.5, sm: 2 },
                        bgcolor: "#f8faff",
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={`${api_url}${item.productImage}`}
                        alt={item.productName}
                        sx={{
                          height: { xs: 190, sm: 205, md: 215 },
                          width: "100%",
                          objectFit: "contain",
                          transition: "transform 0.35s ease",
                          "&:hover": {
                            transform: {
                              xs: "none",
                              md: "scale(1.06)",
                            },
                          },
                        }}
                      />

                      {/* Stock Status */}
                      <Chip
                        label={item.stock > 0 ? "In Stock" : "Out of Stock"}
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 14,
                          left: 14,
                          fontWeight: 700,
                          fontSize: 11,
                          bgcolor: item.stock > 0 ? "#dcfce7" : "#fee2e2",
                          color: item.stock > 0 ? "#15803d" : "#dc2626",
                          border: "1px solid",
                          borderColor:
                            item.stock > 0 ? "#bbf7d0" : "#fecaca",
                        }}
                      />

                      {/* Wishlist */}
                      <Tooltip title="Add to Wishlist">
                        <IconButton
                          onClick={() => HandleAddWishlist(item._id)}
                          aria-label="Add to wishlist"
                          sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            width: 38,
                            height: 38,
                            bgcolor: "#fff",
                            color: "#e11d48",
                            boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
                            "&:hover": {
                              bgcolor: "#fff1f2",
                              transform: "scale(1.08)",
                            },
                          }}
                        >
                          <FavoriteBorderIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>

                    {/* Product Details */}
                    <CardContent
                      sx={{
                        p: { xs: 2, sm: 2.5 },
                        flexGrow: 1,
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: { xs: 15, sm: 16 },
                          fontWeight: 800,
                          color: "#172033",
                        }}
                        noWrap
                      >
                        {item.productName}
                      </Typography>

                      {/* Product Rating */}
                      <Stack
                        direction="row"
                        spacing={0.8}
                        
                        sx={{ mt: 1 , alignItems:"center" }}
                      >
                        {totalreview > 0 ? (
                          <>
                            <Rating
                              value={averageRating}
                              precision={0.1}
                              readOnly
                              size="small"
                            />

                            <Typography
                              sx={{
                                fontSize: 12,
                                fontWeight: 800,
                                color: "#334155",
                              }}
                            >
                              {averageRating.toFixed(1)}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 11,
                                color: "#94a3b8",
                              }}
                            >
                              ({totalreview}{" "}
                              {totalreview === 1 ? "Review" : "Reviews"})
                            </Typography>
                          </>
                        ) : (
                          <Typography
                            sx={{
                              fontSize: 11,
                              color: "#94a3b8",
                              fontWeight: 600,
                            }}
                          >
                            No Reviews Yet
                          </Typography>
                        )}
                      </Stack>

                      <Typography
                        sx={{
                          fontSize: 12,
                          color: "#8490a5",
                          mt: 1,
                          minHeight: 38,
                          lineHeight: 1.6,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.description || "No description available"}
                      </Typography>

                      {/* Price */}
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          sx={{
                            fontSize: 12,
                            color: "#94a3b8",
                            fontWeight: 600,
                          }}
                        >
                          PRICE
                        </Typography>

                        <Typography
                          sx={{
                            fontSize: { xs: 22, sm: 25 },
                            fontWeight: 800,
                            color: "#4338ca",
                          }}
                        >
                          ₹{item.price}
                        </Typography>
                      </Box>

                      <Divider sx={{ my: 2, borderColor: "#edf0f5" }} />

                      {/* SKU and Stock */}
                      <Stack
                        direction="row"
                        gap={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography sx={{ fontSize: 10, color: "#94a3b8" }}>
                            PRODUCT SKU
                          </Typography>

                          <Typography
                            sx={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#475569",
                            }}
                            noWrap
                          >
                            {item.sku}
                          </Typography>
                        </Box>

                        <Box sx={{ textAlign: "right", flexShrink: 0 }}>
                          <Typography sx={{ fontSize: 10, color: "#94a3b8" }}>
                            AVAILABLE
                          </Typography>

                          <Typography
                            sx={{
                              fontSize: 12,
                              fontWeight: 800,
                              color: item.stock > 0 ? "#16a34a" : "#dc2626",
                            }}
                          >
                            {item.stock} Units
                          </Typography>
                        </Box>
                      </Stack>

                      {/* View Details */}
                      <Button
                        fullWidth
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        disabled={item.stock <= 0}
                        onClick={() => {
                          navigate(`/view-single/${item._id}`);
                        }}
                        sx={{
                          mt: 2.5,
                          py: 1.2,
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 700,
                          fontSize: { xs: 13, sm: 14 },
                          bgcolor: "#4f46e5",
                          boxShadow: "none",
                          "&:hover": {
                            bgcolor: "#4338ca",
                            boxShadow: "0 5px 14px rgba(79,70,229,0.2)",
                          },
                          "&.Mui-disabled": {
                            bgcolor: "#e2e8f0",
                            color: "#94a3b8",
                          },
                        }}
                      >
                        View Details
                      </Button>

                      {/* Add To Cart */}
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<AddShoppingCartIcon />}
                        disabled={item.stock <= 0}
                        onClick={() => HandleAddCart(item._id)}
                        sx={{
                          mt: 1.2,
                          py: 1.1,
                          borderRadius: 2,
                          textTransform: "none",
                          fontWeight: 700,
                          fontSize: { xs: 13, sm: 14 },
                          color: "#475569",
                          borderColor: "#dbe1eb",
                          "&:hover": {
                            bgcolor: "#eef2ff",
                            color: "#4338ca",
                            borderColor: "#818cf8",
                          },
                        }}
                      >
                        Add To Cart
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>
    </Drawers1>
  );
}
