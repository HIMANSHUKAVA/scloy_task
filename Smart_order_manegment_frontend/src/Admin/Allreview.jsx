import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

import PageHeader from "../ReuseComponent/PageHeader";
import AdminDrawer from "./AdminDrawer";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import TableSortLabel from "@mui/material/TableSortLabel";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Avatar from "@mui/material/Avatar";
import Rating from "@mui/material/Rating";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import RateReviewIcon from "@mui/icons-material/RateReview";
import StarIcon from "@mui/icons-material/Star";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import CloseIcon from "@mui/icons-material/Close";
import SwapVertIcon from "@mui/icons-material/SwapVert";

export default function Allreview() {
  const api_url = import.meta.env.VITE_API_URL;

  const primary = "#6366f1";
  const dark = "#111827";
  const muted = "#64748b";

  const [review, setreview] = useState([]);
  const [serchtext, setserchtext] = useState("");
  const [status, setstatus] = useState("All");

  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(4);

  const [singldeta, setsingldeta] = useState(null);
  const [dialog, setdialog] = useState(false);
  const [loading, setloading] = useState(false);

  const [updatingId, setupdatingId] = useState(null);

  // Sorting states
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Fetch All Reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await axios.get(`${api_url}/rating/admin/allreviews`, {
          withCredentials: true,
        });

        setreview(res.data.data || []);
      } catch (error) {
        // console.log(error.response?.data?.message || error.message);
      }
    };

    fetchReviews();
  }, [api_url]);

  // Safe string conversion
  const getText = (value) => {
    return String(value ?? "").toLowerCase();
  };

  // Search and Status Filter
  const filterorder = useMemo(() => {
    return review.filter((item) => {
      const search = serchtext.toLowerCase().trim();

      const searchMatch =
        !search ||
        getText(item.reviewTitle).includes(search) ||
        getText(item.reviewDescription).includes(search) ||
        getText(item.userId?.username).includes(search) ||
        getText(item.productId?.productName).includes(search) ||
        getText(item.productId?.sku).includes(search) ||
        getText(item.rating).includes(search);

      const statusMatch = status === "All" || item.reviewStatus === status;

      return searchMatch && statusMatch;
    });
  }, [review, serchtext, status]);

  // Sorting Function
  const sorteddeta = useMemo(() => {
    const result = [...filterorder];

    result.sort((a, b) => {
      let valueA;
      let valueB;

      switch (sortBy) {
        case "username":
          valueA = getText(a.userId?.username);
          valueB = getText(b.userId?.username);
          break;

        case "productName":
          valueA = getText(a.productId?.productName);
          valueB = getText(b.productId?.productName);
          break;

        case "rating":
          valueA = Number(a.rating) || 0;
          valueB = Number(b.rating) || 0;
          break;

        case "reviewStatus":
          valueA = getText(a.reviewStatus);
          valueB = getText(b.reviewStatus);
          break;

        case "createdAt":
        default:
          valueA = new Date(a.createdAt || 0).getTime();
          valueB = new Date(b.createdAt || 0).getTime();
          break;
      }

      if (valueA < valueB) {
        return sortOrder === "asc" ? -1 : 1;
      }

      if (valueA > valueB) {
        return sortOrder === "asc" ? 1 : -1;
      }

      return 0;
    });

    return result;
  }, [filterorder, sortBy, sortOrder]);

  // Pagination
  const pagignetion = sorteddeta.slice(
    page * rowperpage,
    page * rowperpage + rowperpage,
  );

  // Change Sorting
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }

    setpage(0);
  };

  // Reset Page
  useEffect(() => {
    setpage(0);
  }, [serchtext, status]);

  // Date Formatter
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status Colors
  const getStatusColor = (value) => {
    if (value === "Visible") {
      return {
        bgcolor: "#dcfce7",
        color: "#15803d",
      };
    }

    if (value === "Hidden") {
      return {
        bgcolor: "#fee2e2",
        color: "#dc2626",
      };
    }

    return {
      bgcolor: "#f1f5f9",
      color: "#475569",
    };
  };

  // Update Review Status
  const handleStatusUpdate = async (id, newStatus) => {
    const oldReview = review.find((item) => item._id === id);

    if (!oldReview || oldReview.reviewStatus === newStatus) return;

    try {
      setupdatingId(id);

      const res = await axios.put(
        `${api_url}/rating/admin/updatestatus/${id}`,
        { status: newStatus },
        { withCredentials: true },
      );

      setreview((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, reviewStatus: newStatus } : item,
        ),
      );

      setsingldeta((prev) =>
        prev?._id === id ? { ...prev, reviewStatus: newStatus } : prev,
      );

      Swal.fire({
        icon: "success",
        title: "Status Updated!",
        text: res.data.message || `Review is now ${newStatus}.`,
        confirmButtonColor: primary,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message || "Unable to update review status.",
        confirmButtonColor: primary,
      });
    } finally {
      setupdatingId(null);
    }
  };

  // Delete Review
  const hadnldelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete Review?",
      text: "This review will be permanently deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axios.delete(
        `${api_url}/rating/admin/deletereview/${id}`,
        { withCredentials: true },
      );

      setreview((prev) => prev.filter((item) => item._id !== id));

      if (singldeta?._id === id) {
        handlclosedialog();
      }

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: res.data.message || "Review deleted successfully.",
        confirmButtonColor: primary,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: error.response?.data?.message || "Unable to delete review.",
        confirmButtonColor: primary,
      });
    }
  };

  // Fetch Single Review
  const handlselected = async (id) => {
    try {
      setloading(true);
      setdialog(true);
      setsingldeta(null);

      const res = await axios.get(
        `${api_url}/rating/admin/singlereview/${id}`,
        { withCredentials: true },
      );

      setsingldeta(res.data.data);
    } catch (error) {
      setdialog(false);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Review",
        text: error.response?.data?.message || "Something went wrong.",
        confirmButtonColor: primary,
      });
    } finally {
      setloading(false);
    }
  };

  const handlclosedialog = () => {
    setdialog(false);
    setsingldeta(null);
  };

  // Sortable Heading
  const SortHeading = ({ label, column }) => (
    <TableSortLabel
      active={sortBy === column}
      direction={sortBy === column ? sortOrder : "asc"}
      onClick={() => handleSort(column)}
      IconComponent={SwapVertIcon}
      sx={{
        color: "#64748b !important",
        fontWeight: 800,
        fontSize: 11,
        letterSpacing: 0.5,
        whiteSpace: "nowrap",
        "& .MuiTableSortLabel-icon": {
          color: `${primary} !important`,
        },
      }}
    >
      {label}
    </TableSortLabel>
  );

  return (
    <>
      <AdminDrawer>
        <Box
          sx={{
            p: { xs: 2, sm: 2.5, md: 3 },
            minHeight: "100vh",
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            bgcolor: "#f5f7fb",
          }}
        >
          <PageHeader
            backPath="/admin/home"
            breadcrumbs={[
              { label: "Dashboard", path: "/admin/home" },
              { label: "USER REVIEWS" },
            ]}
          />

          {/* Page Heading */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            sx={{
              mt: 3,
              mb: 3,
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h5" fontWeight={800} color={dark}>
                Customer Reviews
              </Typography>

              <Typography variant="body2" color={muted} sx={{ mt: 0.5 }}>
                Manage and monitor all customer feedback and ratings.
              </Typography>
            </Box>

            <Chip
              icon={<RateReviewIcon />}
              label={`${review.length} Total Reviews`}
              sx={{
                bgcolor: "#eef2ff",
                color: primary,
                fontWeight: 700,
                borderRadius: 2,
                height: 36,
                "& .MuiChip-icon": { color: primary },
              }}
            />
          </Stack>

          {/* Main Table */}
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #e2e8f0",
              overflow: "hidden",
              bgcolor: "#fff",
            }}
          >
            {/* Search and Filter */}
            <Box
              sx={{
                p: { xs: 2, sm: 2.5 },
                display: "flex",
                alignItems: { xs: "stretch", sm: "center" },
                justifyContent: "space-between",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box>
                <Typography fontWeight={750} fontSize={16} color={dark}>
                  All Reviews
                </Typography>

                <Typography variant="caption" color={muted}>
                  View and manage customer feedback
                </Typography>
              </Box>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                <TextField
                  size="small"
                  placeholder="Search reviews..."
                  value={serchtext}
                  onChange={(e) => setserchtext(e.target.value)}
                  sx={{
                    minWidth: { xs: "100%", sm: 240 },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                    },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: muted }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <Select
                    value={status}
                    onChange={(e) => setstatus(e.target.value)}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="All">All Status</MenuItem>
                    <MenuItem value="Visible">Visible</MenuItem>
                    <MenuItem value="Hidden">Hidden</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Box>

            <Divider />

            {/* Reviews Table */}
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 1100 }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#f8fafc" }}>
                    <TableCell>
                      <SortHeading label="CUSTOMER" column="username" />
                    </TableCell>

                    <TableCell>
                      <SortHeading label="PRODUCT" column="productName" />
                    </TableCell>

                    <TableCell>
                      <Typography
                        fontWeight={800}
                        color="#64748b"
                        fontSize={11}
                      >
                        REVIEW
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <SortHeading label="RATING" column="rating" />
                    </TableCell>

                    <TableCell>
                      <SortHeading label="DATE" column="createdAt" />
                    </TableCell>

                    <TableCell>
                      <SortHeading label="STATUS" column="reviewStatus" />
                    </TableCell>

                    <TableCell>
                      <Typography
                        fontWeight={800}
                        color="#64748b"
                        fontSize={11}
                      >
                        ACTION
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {pagignetion.length > 0 ? (
                    pagignetion.map((item) => (
                      <TableRow
                        key={item._id}
                        hover
                        sx={{
                          "& td": {
                            py: 2,
                            borderColor: "#f1f5f9",
                          },
                        }}
                      >
                        {/* Customer */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1.5}
                          >
                            <Avatar
                              sx={{
                                bgcolor: "#eef2ff",
                                color: primary,
                                width: 38,
                                height: 38,
                                fontWeight: 700,
                              }}
                            >
                              {item.userId?.username
                                ?.charAt(0)
                                ?.toUpperCase() || "U"}

                            </Avatar>

                            <Box>
                              <Typography
                                fontWeight={700}
                                fontSize={13}
                                color={dark}
                              >
                                {item.userId?.username || "Unknown User"}
                              </Typography>

                              <Typography variant="caption" color={muted}>
                                {item.userId?.email}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* Product */}
                        <TableCell>
                          <Typography
                            fontWeight={650}
                            fontSize={13}
                            color={dark}
                          >
                            {item.productId?.productName || "N/A"}
                          </Typography>

                          <Typography variant="caption" color={muted}>
                            SKU: {item.productId?.sku || "N/A"}
                          </Typography>
                        </TableCell>

                        {/* Review */}
                        <TableCell sx={{ maxWidth: 190 }}>
                          <Typography
                            fontWeight={650}
                            fontSize={13}
                            noWrap
                            color={dark}
                          >
                            {item.reviewTitle || "No Title"}
                          </Typography>

                          <Typography
                            variant="caption"
                            color={muted}
                            sx={{
                              display: "block",
                              maxWidth: 180,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.reviewDescription || "No Description"}
                          </Typography>
                        </TableCell>

                        {/* Rating */}
                        <TableCell>
                          <Stack spacing={0.4}>
                            <Rating
                              value={Number(item.rating) || 0}
                              readOnly
                              size="small"
                              precision={0.5}
                            />

                            <Typography
                              variant="caption"
                              fontWeight={700}
                              color={dark}
                            >
                              {item.rating}/5
                            </Typography>
                          </Stack>
                        </TableCell>

                        {/* Date */}
                        <TableCell>
                          <Typography
                            fontSize={12}
                            fontWeight={600}
                            color={dark}
                            sx={{ whiteSpace: "nowrap" }}
                          >
                            {formatDate(item.createdAt)}
                          </Typography>
                        </TableCell>

                        {/* Update Status */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1}
                          >
                            <FormControl
                              size="small"
                              sx={{ minWidth: 115 }}
                              disabled={updatingId === item._id}
                            >
                              <Select
                                value={item.reviewStatus || "Hidden"}
                                onChange={(e) =>
                                  handleStatusUpdate(item._id, e.target.value)
                                }
                                sx={{
                                  borderRadius: 2,
                                  fontWeight: 700,
                                  fontSize: 12,
                                  bgcolor:
                                    item.reviewStatus === "Visible"
                                      ? "#dcfce7"
                                      : "#fee2e2",
                                  color:
                                    item.reviewStatus === "Visible"
                                      ? "#15803d"
                                      : "#dc2626",
                                  "& .MuiOutlinedInput-notchedOutline": {
                                    borderColor:
                                      item.reviewStatus === "Visible"
                                        ? "#86efac"
                                        : "#fca5a5",
                                  },
                                }}
                              >
                                <MenuItem value="Visible">
                                  <Chip
                                    size="small"
                                    label="Visible"
                                    sx={{
                                      bgcolor: "#dcfce7",
                                      color: "#15803d",
                                      fontWeight: 700,
                                    }}
                                  />
                                </MenuItem>

                                <MenuItem value="Hidden">
                                  <Chip
                                    size="small"
                                    label="Hidden"
                                    sx={{
                                      bgcolor: "#fee2e2",
                                      color: "#dc2626",
                                      fontWeight: 700,
                                    }}
                                  />
                                </MenuItem>
                              </Select>
                            </FormControl>

                            {updatingId === item._id && (
                              <CircularProgress
                                size={16}
                                sx={{ color: primary }}
                              />
                            )}
                          </Stack>
                        </TableCell>

                        {/* Actions */}
                        <TableCell>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title="View Review">
                              <IconButton
                                onClick={() => handlselected(item._id)}
                                sx={{
                                  color: primary,
                                  bgcolor: "#eef2ff",
                                  borderRadius: 2,
                                  "&:hover": { bgcolor: "#e0e7ff" },
                                }}
                                size="small"
                              >
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Delete Review">
                              <IconButton
                                onClick={() => hadnldelete(item._id)}
                                sx={{
                                  color: "#ef4444",
                                  bgcolor: "#fef2f2",
                                  borderRadius: 2,
                                  "&:hover": { bgcolor: "#fee2e2" },
                                }}
                                size="small"
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 7 }}>
                        <RateReviewIcon
                          sx={{ fontSize: 45, color: "#cbd5e1", mb: 1 }}
                        />

                        <Typography fontWeight={700} color={dark}>
                          No Reviews Found
                        </Typography>

                        <Typography variant="caption" color={muted}>
                          Try changing your search or filter.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Divider />

            <TablePagination
              component="div"
              count={sorteddeta.length}
              page={page}
              onPageChange={(e, newpage) => setpage(newpage)}
              rowsPerPage={rowperpage}
              onRowsPerPageChange={(e) => {
                setrowperpage(parseInt(e.target.value, 10));
                setpage(0);
              }}
              rowsPerPageOptions={[4, 8, 12, 20]}
              sx={{
                "& .MuiTablePagination-toolbar": {
                  minHeight: 60,
                  px: 2,
                },
              }}
            />
          </Paper>

          {/* Single Review Dialog */}
          <Dialog
            open={dialog}
            onClose={handlclosedialog}
            fullWidth
            maxWidth="sm"
            slotProps={{
              paper: {
                sx: {
                  borderRadius: 3,
                  overflow: "hidden",
                },
              },
            }}
          >
            <DialogTitle sx={{ p: 2.5, bgcolor: "#f8fafc" }}>
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Box>
                  <Typography fontWeight={800} fontSize={19} color={dark}>
                    Review Details
                  </Typography>

                  <Typography variant="caption" color={muted}>
                    Complete customer feedback information
                  </Typography>
                </Box>

                <IconButton onClick={handlclosedialog}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Stack>
            </DialogTitle>

            <Divider />

            <DialogContent sx={{ p: 3, minHeight: 250 }}>
              {loading ? (
                <Stack
                  sx={{
                    minHeight: 250,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  spacing={2}
                >
                  <CircularProgress size={35} sx={{ color: primary }} />

                  <Typography color={muted} fontSize={13}>
                    Loading review details...
                  </Typography>
                </Stack>
              ) : singldeta ? (
                <Stack spacing={3}>
                  {/* Customer Information */}
                  <Box>
                    <Stack
                      direction="row"
                      sx={{ alignItems: "center" }}
                      spacing={1}
                      mb={1.5}
                    >
                      <PersonOutlineIcon sx={{ color: primary }} />

                      <Typography fontWeight={750} color={dark}>
                        Customer Information
                      </Typography>
                    </Stack>

                    <Paper
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2, bgcolor: "#fafbff" }}
                    >
                      <Stack
                        direction="row"
                        sx={{ alignItems: "center" }}
                        spacing={1.5}
                      >
                        <Avatar
                          sx={{
                            width: 48,
                            height: 48,
                            bgcolor: "#e0e7ff",
                            color: primary,
                            fontWeight: 800,
                          }}
                        >
                          {singldeta.userId?.username
                            ?.charAt(0)
                            ?.toUpperCase() || "U"}
                        </Avatar>

                        <Box>
                          <Typography fontWeight={750} color={dark}>
                            {singldeta.userId?.username || "Unknown User"}
                          </Typography>

                          <Typography fontWeight={750} color={dark}>
                            {singldeta.userId?.email || "Unknown User"}
                          </Typography>

                          <Typography variant="caption" color={muted}>
                            Customer Review
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Box>

                  {/* Product Information */}
                  <Box>
                    <Stack
                      direction="row"
                      sx={{ alignItems: "center" }}
                      spacing={1}
                      mb={1.5}
                    >
                      <Inventory2OutlinedIcon sx={{ color: primary }} />

                      <Typography fontWeight={750} color={dark}>
                        Product Information
                      </Typography>
                    </Stack>
                  </Box>

                  {/* Rating and Feedback */}
                  <Box>
                    <Typography fontWeight={750} color={dark} mb={1.5}>
                      Rating & Feedback
                    </Typography>

                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: "#fffbeb",
                        borderColor: "#fde68a",
                      }}
                    >
                      <Stack
                        direction="row"
                        sx={{
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography fontWeight={700} color={dark}>
                          Customer Rating
                        </Typography>

                        <Chip
                          icon={
                            <StarIcon sx={{ color: "#f59e0b !important" }} />
                          }
                          label={`${singldeta.rating || 0} / 5`}
                          sx={{
                            fontWeight: 800,
                            bgcolor: "#fef3c7",
                            color: "#92400e",
                          }}
                        />
                      </Stack>

                      <Rating
                        value={Number(singldeta.rating) || 0}
                        readOnly
                        size="large"
                        sx={{ mt: 1 }}
                      />

                      <Divider sx={{ my: 2 }} />

                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color={muted}
                      >
                        REVIEW TITLE
                      </Typography>

                      <Typography
                        fontWeight={750}
                        color={dark}
                        sx={{ mt: 0.5 }}
                      >
                        {singldeta.reviewTitle || "No Title"}
                      </Typography>

                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color={muted}
                        sx={{ mt: 2, display: "block" }}
                      >
                        REVIEW DESCRIPTION
                      </Typography>

                      <Typography
                        variant="body2"
                        color="#475569"
                        sx={{
                          mt: 0.7,
                          lineHeight: 1.8,
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {singldeta.reviewDescription ||
                          "No Description Provided"}
                      </Typography>
                    </Paper>
                  </Box>

                  {/* Additional Information */}
                  <Box>
                    <Typography fontWeight={750} color={dark} mb={1.5}>
                      Additional Information
                    </Typography>

                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                      <Stack
                        direction="row"
                        sx={{
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 2,
                        }}
                      >
                        <Typography
                          fontSize={13}
                          color={muted}
                          fontWeight={600}
                        >
                          Review Status
                        </Typography>

                        <Chip
                          size="small"
                          label={singldeta.reviewStatus || "N/A"}
                          sx={{
                            ...getStatusColor(singldeta.reviewStatus),
                            fontWeight: 750,
                          }}
                        />
                      </Stack>

                      <Divider sx={{ mb: 2 }} />

                      <Stack
                        direction="row"
                        sx={{ alignItems: "center" }}
                        spacing={1}
                      >
                        <CalendarMonthIcon
                          sx={{ color: primary, fontSize: 20 }}
                        />

                        <Box>
                          <Typography fontSize={11} color={muted}>
                            Created Date
                          </Typography>

                          <Typography
                            fontSize={13}
                            fontWeight={650}
                            color={dark}
                          >
                            {formatDate(singldeta.createdAt)}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Box>
                </Stack>
              ) : (
                <Typography
                  sx={{ textAlign: "center", color: { muted }, py: 5 }}
                >
                  Review details not available.
                </Typography>
              )}
            </DialogContent>

            <Divider />

            <DialogActions sx={{ p: 2, bgcolor: "#f8fafc" }}>
              <Button
                onClick={handlclosedialog}
                variant="contained"
                sx={{
                  bgcolor: primary,
                  px: 3,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#4f46e5" },
                }}
              >
                Close
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </AdminDrawer>
    </>
  );
}
