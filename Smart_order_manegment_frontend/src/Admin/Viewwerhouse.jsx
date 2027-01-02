import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import api from "../axiosInstance";
import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import Swal from "sweetalert2";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import Select from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import Stack from "@mui/material/Stack";

import SearchIcon from "@mui/icons-material/Search";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import AddIcon from "@mui/icons-material/Add";

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    bgcolor: "#fff",
  },
};

function DetailItem({ label, value, icon }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        py: 1.5,
      }}
    >
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: 2,
          bgcolor: "#eef2ff",
          color: "#4f46e5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {label}
        </Typography>

        <Typography
          variant="body2"
          fontWeight={600}
          color="#1e293b"
          sx={{ overflowWrap: "anywhere" }}
        >
          {value || "-"}
        </Typography>
      </Box>
    </Box>
  );
}

const initialForm = {
  warehouseName: "",
  warehouseCode: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  contactPerson: "",
  contactNumber: "",
  status: "Active",
};

export default function Viewwerhouse() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [deta, setdeta] = useState([]);
  const [serch, setserch] = useState("");
  const [states, setstates] = useState("All");

  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  const [sortBy, setSortBy] = useState("pincode");
  const [sortOrder, setSortOrder] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [statusLoading, setStatusLoading] = useState(null);

  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [form, setForm] = useState(initialForm);

  // Fetch warehouse data
  const fetchWarehouse = async () => {
    try {
      setLoading(true);

      const res = await api.get("/wp/warehouse/view");

      setdeta(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (error) {
      console.error("Fetch warehouse error:", error);

      Swal.fire({
        icon: "error",
        title: t("warehouse.errorTitle"),
        text: t("warehouse.fetchError"),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouse();
  }, []);

  // Search and status filter
  const filterorder = useMemo(() => {
    const searchText = serch.toLowerCase().trim();

    return deta.filter((item) => {
      const searchMatch =
        !searchText ||
        [
          item.warehouseName,
          item.warehouseCode,
          item.address,
          item.city,
          item.state,
          item.pincode,
          item.contactPerson,
          item.contactNumber,
          item.status,
        ].some((field) =>
          String(field ?? "")
            .toLowerCase()
            .includes(searchText),
        );

      const statusMatch = states === "All" || item.status === states;

      return searchMatch && statusMatch;
    });
  }, [deta, serch, states]);

  // Sorting
  const sortedData = useMemo(() => {
    return [...filterorder].sort((a, b) => {
      const valueA = String(a[sortBy] ?? "").toLowerCase();
      const valueB = String(b[sortBy] ?? "").toLowerCase();

      const result = valueA.localeCompare(valueB, undefined, {
        numeric: true,
        sensitivity: "base",
      });

      return sortOrder === "asc" ? result : -result;
    });
  }, [filterorder, sortBy, sortOrder]);

  // Pagination
  const paginatedData = useMemo(() => {
    const startIndex = page * rowperpage;
    return sortedData.slice(startIndex, startIndex + rowperpage);
  }, [sortedData, page, rowperpage]);

  // Reset page when filters change
  useEffect(() => {
    setpage(0);
  }, [serch, states, rowperpage, sortBy, sortOrder]);

  // Open view dialog
  const handleView = (item) => {
    setSelectedWarehouse(item);
    setViewOpen(true);
  };

  // Open edit dialog
  const handleEdit = (item) => {
    setSelectedWarehouse(item);

    setForm({
      warehouseName: item.warehouseName || "",
      warehouseCode: item.warehouseCode || "",
      address: item.address || "",
      city: item.city || "",
      state: item.state || "",
      pincode: item.pincode || "",
      contactPerson: item.contactPerson || "",
      contactNumber: item.contactNumber || "",
      status: item.status || "Active",
    });

    setEditOpen(true);
  };

  // Edit form change
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "warehouseCode") {
      updatedValue = value.toUpperCase().replace(/\s/g, "");
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    if (name === "contactNumber") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));
  };

  // Update warehouse
  const handleUpdate = async () => {
    if (
      !form.warehouseName.trim() ||
      !form.warehouseCode.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim() ||
      !form.contactPerson.trim() ||
      !form.contactNumber.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: t("warehouse.requiredFields"),
        text: t("warehouse.fillAllDetails"),
      });
      return;
    }

    if (!/^[A-Z0-9_-]{2,20}$/.test(form.warehouseCode.trim())) {
      Swal.fire({
        icon: "warning",
        title: t("warehouse.invalidCode"),
        text: t("warehouse.codeValidation"),
      });
      return;
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      Swal.fire({
        icon: "warning",
        title: t("warehouse.invalidPincode"),
        text: t("warehouse.pincodeValidation"),
      });
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.contactNumber)) {
      Swal.fire({
        icon: "warning",
        title: t("warehouse.invalidContact"),
        text: t("warehouse.contactValidation"),
      });
      return;
    }

    try {
      setEditLoading(true);

      const payload = {
        ...form,
        warehouseName: form.warehouseName.trim(),
        warehouseCode: form.warehouseCode.trim().toUpperCase(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        contactPerson: form.contactPerson.trim(),
        pincode: form.pincode.trim(),
        contactNumber: form.contactNumber.trim(),
      };

      const res = await api.put(
        `/wp/warehouse/update/${selectedWarehouse._id}`,
        payload,
      );

      Swal.fire({
        icon: "success",
        title: t("warehouse.updatedTitle"),
        text: res.data.message || t("warehouse.updatedMessage"),
        timer: 1800,
        showConfirmButton: false,
      });

      setEditOpen(false);
      setSelectedWarehouse(null);

      await fetchWarehouse();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("warehouse.updateFailed"),
        text: error.response?.data?.message || t("warehouse.updateError"),
      });
    } finally {
      setEditLoading(false);
    }
  };

  // Change warehouse status
  const handleStatusChange = async (id, newStatus) => {
    const oldWarehouse = deta.find((item) => item._id === id);

    if (!oldWarehouse || oldWarehouse.status === newStatus) return;

    try {
      setStatusLoading(id);

      await api.patch(`/wp/warehouse/status/${id}`, {
        status: newStatus,
      });

      setdeta((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: newStatus } : item,
        ),
      );

      setSelectedWarehouse((prev) =>
        prev?._id === id ? { ...prev, status: newStatus } : prev,
      );

      Swal.fire({
        icon: "success",
        title: t("warehouse.statusUpdated"),
        text:
          newStatus === "Active"
            ? t("warehouse.warehouseNowActive")
            : t("warehouse.warehouseNowInactive"),
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("warehouse.statusFailed"),
        text: error.response?.data?.message || t("warehouse.statusError"),
      });
    } finally {
      setStatusLoading(null);
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          width: "100%",
          minHeight: "calc(100vh - 76px)",
          bgcolor: "#f8fafc",
          p: { xs: 2, sm: 3, md: 4 },
          boxSizing: "border-box",
        }}
      >
        <PageHeader
          title={t("warehouse.pageTitle")}
          subtitle={t("warehouse.pageSubtitle")}
          backPath="/admin/home"
          breadcrumbs={[
            {
              label: t("warehouse.dashboard"),
              path: "/admin/home",
            },

            {
              label: t("warehouse.viewWarehouses"),
            },
          ]}
        />
        {/* Page Header and Add Button */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexDirection: "flex-end",
            gap: 2,

            flexWrap: "wrap",
            mb: 3,
          }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/admin/addwerehouse")}
            sx={{
              bgcolor: "#4f46e5",
              borderRadius: 2,
              px: 2.5,
              py: 1,
              textTransform: "none",
              fontWeight: 600,
              whiteSpace: "nowrap",
              "&:hover": {
                bgcolor: "#4338ca",
              },
            }}
          >
            Add Warehouse
          </Button>

          <Button
            variant="contained"
            startIcon={<Inventory2OutlinedIcon />}
            onClick={() => navigate("/admin/stockwise")}
            sx={{
              bgcolor: "##16a34a",
              borderRadius: 2,
              px: 2.5,
              py: 1,
              textTransform: "none",
              fontWeight: 600,
              whiteSpace: "nowrap",
              "&:hover": {
                bgcolor: "#16a34a",
              },
            }}
          >
            Stock Manegment
          </Button>
        </Box>

        {/* Table Card */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
            bgcolor: "#fff",
          }}
        >
          {/* Card Header */}
          <Box
            sx={{
              p: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Box>
              <Typography fontWeight={700} color="#1e293b">
                {t("warehouse.registeredWarehouses")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("warehouse.manageWarehouseInfo")}
              </Typography>
            </Box>

            {/* Search and Filters */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{
                width: { xs: "100%", md: "auto" },
                flexWrap: { sm: "wrap", md: "nowrap" },
              }}
            >
              <TextField
                size="small"
                placeholder={t("warehouse.searchPlaceholder")}
                value={serch}
                onChange={(e) => setserch(e.target.value)}
                sx={{
                  width: { xs: "100%", sm: 220 },
                  ...inputSx,
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: "#94a3b8" }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                select
                size="small"
                label={t("warehouse.status")}
                value={states}
                onChange={(e) => setstates(e.target.value)}
                sx={{ minWidth: 130, ...inputSx }}
              >
                <MenuItem value="All">{t("warehouse.allStatus")}</MenuItem>
                <MenuItem value="Active">{t("warehouse.active")}</MenuItem>
                <MenuItem value="Inactive">{t("warehouse.inactive")}</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label={t("warehouse.sortBy")}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{ minWidth: 145, ...inputSx }}
              >
                <MenuItem value="warehouseName">
                  {t("warehouse.warehouseName")}
                </MenuItem>
                <MenuItem value="warehouseCode">
                  {t("warehouse.warehouseCode")}
                </MenuItem>
                <MenuItem value="city">{t("warehouse.city")}</MenuItem>
                <MenuItem value="state">{t("warehouse.state")}</MenuItem>
                <MenuItem value="pincode">{t("warehouse.pincode")}</MenuItem>
                <MenuItem value="status">{t("warehouse.status")}</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label={t("warehouse.order")}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                sx={{ minWidth: 135, ...inputSx }}
              >
                <MenuItem value="asc">{t("warehouse.ascending")}</MenuItem>
                <MenuItem value="desc">{t("warehouse.descending")}</MenuItem>
              </TextField>
            </Stack>
          </Box>

          <Divider />

          {/* Warehouse Table */}
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 950 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#f8fafc" }}>
                  {[
                    t("warehouse.srNo"),
                    t("warehouse.warehouseDetails"),
                    t("warehouse.address"),
                    t("warehouse.city"),
                    t("warehouse.contactPerson"),
                    t("warehouse.contactNumber"),
                    t("warehouse.status"),
                    t("warehouse.actions"),
                  ].map((heading) => (
                    <TableCell
                      key={heading}
                      sx={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: "#64748b",
                        letterSpacing: 0.4,
                        whiteSpace: "nowrap",
                        py: 2,
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                      <CircularProgress size={28} />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                      >
                        {t("warehouse.loadingWarehouses")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 7 }}>
                      <WarehouseOutlinedIcon
                        sx={{ fontSize: 45, color: "#94a3b8" }}
                      />
                      <Typography
                        fontWeight={600}
                        color="#475569"
                        sx={{ mt: 1 }}
                      >
                        {t("warehouse.noWarehouseFound")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("warehouse.changeSearchFilter")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((item, index) => (
                    <TableRow
                      key={item._id}
                      hover
                      sx={{
                        "&:hover": {
                          bgcolor: "#f8fafc",
                        },
                        "& td": {
                          borderBottom: "1px solid #f1f5f9",
                        },
                      }}
                    >
                      <TableCell sx={{ color: "#475569", fontWeight: 600 }}>
                        {page * rowperpage + index + 1}
                      </TableCell>

                      <TableCell sx={{ minWidth: 190 }}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 38,
                              height: 38,
                              bgcolor: "#e0e7ff",
                              color: "#4f46e5",
                            }}
                          >
                            <WarehouseOutlinedIcon fontSize="small" />
                          </Avatar>

                          <Box>
                            <Typography
                              fontWeight={700}
                              fontSize={13}
                              color="#1e293b"
                            >
                              {item.warehouseName}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {item.warehouseCode}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell sx={{ minWidth: 150 }}>
                        <Typography variant="body2" color="#475569">
                          {item.address}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" color="#334155">
                          {item.city}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 140 }}>
                        <Typography variant="body2" color="#334155">
                          {item.contactPerson}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Typography variant="body2" color="#334155">
                          {item.contactNumber}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <FormControl size="small" sx={{ minWidth: 112 }}>
                          <Select
                            value={item.status || "Inactive"}
                            disabled={statusLoading === item._id}
                            onChange={(e) =>
                              handleStatusChange(item._id, e.target.value)
                            }
                            sx={{
                              height: 32,
                              borderRadius: 2,
                              fontSize: 12,
                              fontWeight: 700,
                              bgcolor:
                                item.status === "Active"
                                  ? "#ecfdf3"
                                  : "#f1f5f9",
                              color:
                                item.status === "Active"
                                  ? "#15803d"
                                  : "#64748b",
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor:
                                  item.status === "Active"
                                    ? "#bbf7d0"
                                    : "#e2e8f0",
                              },
                            }}
                          >
                            <MenuItem value="Active">
                              {t("warehouse.active")}
                            </MenuItem>
                            <MenuItem value="Inactive">
                              {t("warehouse.inactive")}
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <Tooltip title={t("warehouse.viewDetails")}>
                            <IconButton
                              size="small"
                              onClick={() => handleView(item)}
                              sx={{
                                bgcolor: "#eff6ff",
                                color: "#2563eb",
                                borderRadius: 1.5,
                                "&:hover": {
                                  bgcolor: "#dbeafe",
                                },
                              }}
                            >
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={t("warehouse.editWarehouse")}>
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item)}
                              sx={{
                                bgcolor: "#eef2ff",
                                color: "#4f46e5",
                                borderRadius: 1.5,
                                "&:hover": {
                                  bgcolor: "#e0e7ff",
                                },
                              }}
                            >
                              <EditOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            component="div"
            count={sortedData.length}
            page={page}
            onPageChange={(event, newPage) => setpage(newPage)}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={(e) => {
              setrowperpage(Number(e.target.value));
              setpage(0);
            }}
            rowsPerPageOptions={[5, 10, 15, 20]}
            labelRowsPerPage={t("warehouse.rowsPerPage")}
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} ${t("warehouse.of")} ${
                count !== -1 ? count : `${t("warehouse.moreThan")} ${to}`
              }`
            }
            sx={{
              borderTop: "1px solid #e2e8f0",
              color: "#64748b",
              "& .MuiTablePagination-toolbar": {
                minHeight: 65,
              },
            }}
          />
        </Paper>

        {/* Footer */}
        <Typography
          textAlign="center"
          variant="body2"
          color="#64748b"
          sx={{ mt: 3, fontWeight: 500 }}
        >
          {t("warehouse.footer")}
        </Typography>
      </Box>

      {/* VIEW DIALOG */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pb: 2,
          }}
        >
          <Box>
            <Typography fontWeight={700} fontSize={18}>
              {t("warehouse.warehouseDetails")}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("warehouse.completeWarehouseInfo")}
            </Typography>
          </Box>

          <IconButton onClick={() => setViewOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        {selectedWarehouse && (
          <DialogContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 55,
                  height: 55,
                  bgcolor: "#e0e7ff",
                  color: "#4f46e5",
                }}
              >
                <WarehouseOutlinedIcon fontSize="large" />
              </Avatar>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontWeight={700} fontSize={17}>
                  {selectedWarehouse.warehouseName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedWarehouse.warehouseCode}
                </Typography>
              </Box>

              <Chip
                label={
                  selectedWarehouse.status === "Active"
                    ? t("warehouse.active")
                    : t("warehouse.inactive")
                }
                color={
                  selectedWarehouse.status === "Active" ? "success" : "default"
                }
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>

            <Divider />

            <Grid container spacing={1} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.warehouseName")}
                  value={selectedWarehouse.warehouseName}
                  icon={<WarehouseOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.warehouseCode")}
                  value={selectedWarehouse.warehouseCode}
                  icon={<BadgeOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <DetailItem
                  label={t("warehouse.address")}
                  value={selectedWarehouse.address}
                  icon={<LocationOnOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.city")}
                  value={selectedWarehouse.city}
                  icon={<LocationOnOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.state")}
                  value={selectedWarehouse.state}
                  icon={<LocationOnOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.pincode")}
                  value={selectedWarehouse.pincode}
                  icon={<LocationOnOutlinedIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.contactPerson")}
                  value={selectedWarehouse.contactPerson}
                  icon={<PersonOutlineIcon fontSize="small" />}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <DetailItem
                  label={t("warehouse.contactNumber")}
                  value={selectedWarehouse.contactNumber}
                  icon={<PhoneOutlinedIcon fontSize="small" />}
                />
              </Grid>
            </Grid>
          </DialogContent>
        )}

        <Divider />

        <DialogActions sx={{ p: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setViewOpen(false)}
            sx={{
              textTransform: "none",
              borderRadius: 2,
            }}
          >
            {t("warehouse.close")}
          </Button>

          <Button
            variant="contained"
            startIcon={<EditOutlinedIcon />}
            onClick={() => {
              setViewOpen(false);
              handleEdit(selectedWarehouse);
            }}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              bgcolor: "#4f46e5",
              "&:hover": {
                bgcolor: "#4338ca",
              },
            }}
          >
            {t("warehouse.editWarehouse")}
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT DIALOG */}
      <Dialog
        open={editOpen}
        onClose={() => !editLoading && setEditOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Typography fontWeight={700} fontSize={18}>
              {t("warehouse.editWarehouse")}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("warehouse.updateWarehouseInfo")}
            </Typography>
          </Box>

          <IconButton onClick={() => setEditOpen(false)} disabled={editLoading}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ p: 3 }}>
          <Typography fontWeight={700} color="#334155" sx={{ mb: 2 }}>
            {t("warehouse.basicInformation")}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.warehouseName")}
                name="warehouseName"
                value={form.warehouseName}
                onChange={handleChange}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.warehouseCode")}
                name="warehouseCode"
                value={form.warehouseCode}
                onChange={handleChange}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.address")}
                name="address"
                value={form.address}
                onChange={handleChange}
                multiline
                minRows={2}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.city")}
                name="city"
                value={form.city}
                onChange={handleChange}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.state")}
                name="state"
                value={form.state}
                onChange={handleChange}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.pincode")}
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                sx={inputSx}
                slotProps={{
                  htmlInput: {
                    maxLength: 6,
                    inputMode: "numeric",
                  },
                }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Typography fontWeight={700} color="#334155" sx={{ mb: 2 }}>
            {t("warehouse.contactInformation")}
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.contactPerson")}
                name="contactPerson"
                value={form.contactPerson}
                onChange={handleChange}
                sx={inputSx}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                label={t("warehouse.contactNumber")}
                name="contactNumber"
                value={form.contactNumber}
                onChange={handleChange}
                sx={inputSx}
                slotProps={{
                  htmlInput: {
                    maxLength: 10,
                    inputMode: "numeric",
                  },
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                size="small"
                label={t("warehouse.warehouseStatus")}
                name="status"
                value={form.status}
                onChange={handleChange}
                sx={inputSx}
              >
                <MenuItem value="Active">{t("warehouse.active")}</MenuItem>
                <MenuItem value="Inactive">{t("warehouse.inactive")}</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 2.5 }}>
          <Button
            variant="outlined"
            onClick={() => setEditOpen(false)}
            disabled={editLoading}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 2.5,
            }}
          >
            {t("warehouse.cancel")}
          </Button>

          <Button
            variant="contained"
            onClick={handleUpdate}
            disabled={editLoading}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              bgcolor: "#4f46e5",
              "&:hover": {
                bgcolor: "#4338ca",
              },
            }}
          >
            {editLoading ? t("warehouse.updating") : t("warehouse.saveChanges")}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminDrawer>
  );
}
