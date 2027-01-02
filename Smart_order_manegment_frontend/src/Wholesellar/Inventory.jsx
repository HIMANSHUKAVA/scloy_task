import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Avatar from "@mui/material/Avatar";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import WidgetsOutlinedIcon from "@mui/icons-material/WidgetsOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5600"
).replace(/\/$/, "");

export default function Inventory() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [warehouses, setWarehouses] = useState([]);
  const [stock, setStock] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState("");

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [viewOpen, setViewOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editQuantity, setEditQuantity] = useState("");
  const [saving, setSaving] = useState(false);

  const [allWarehouseStocks, setAllWarehouseStocks] = useState([]);

  // Selected warehouse details
  const warehouseDetail = useMemo(
    () => warehouses.find((item) => item._id === selectedWarehouse) || null,
    [warehouses, selectedWarehouse],
  );

  // Normalize API response array
  const getArray = (response) => {
    const data = response?.data?.data;
    return Array.isArray(data) ? data : [];
  };

  // Image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return `${API_BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // Fetch all active warehouses
  const getWarehouses = useCallback(async () => {
    const res = await api.get("/wp/warehouse/view");

    const allWarehouses = getArray(res);

    const activeWarehouses = allWarehouses.filter(
      (item) => item.status?.toLowerCase() === "active",
    );

    setWarehouses(activeWarehouses);

    setSelectedWarehouse((previous) => {
      if (activeWarehouses.some((item) => item._id === previous)) {
        return previous;
      }

      return activeWarehouses[0]?._id || "";
    });

    return activeWarehouses;
  }, []);

  // Fetch stock of selected warehouse
  const getWarehouseStock = useCallback(
    async (warehouseId) => {
      if (!warehouseId) {
        setStock([]);
        return;
      }

      setLoading(true);

      try {
        const res = await api.get(
          `/wp/warehouse-stock/warehouse/${warehouseId}`,
        );

        setStock(getArray(res));
        setPage(0);
      } catch (error) {
        console.error(
          "Warehouse stock error:",
          error.response?.data || error.message,
        );

        setStock([]);

        Swal.fire(
          t("error"),
          error.response?.data?.message || t("inventoryStockLoadError"),
          "error",
        );
      } finally {
        setLoading(false);
      }
    },
    [t],
  );

  // Fetch stock of all active warehouses for overall total
  const getAllWarehouseStocks = useCallback(async (warehouseList) => {
    if (!warehouseList.length) {
      setAllWarehouseStocks([]);
      return;
    }

    const results = await Promise.allSettled(
      warehouseList.map((warehouse) =>
        api.get(`/wp/warehouse-stock/warehouse/${warehouse._id}`),
      ),
    );

    const combined = [];

    results.forEach((result) => {
      if (result.status === "fulfilled") {
        combined.push(...getArray(result.value));
      }
    });

    setAllWarehouseStocks(combined);
  }, []);

  // Initial warehouse loading
  const initializeInventory = useCallback(async () => {
    try {
      setRefreshing(true);

      const activeWarehouses = await getWarehouses();

      await getAllWarehouseStocks(activeWarehouses);
    } catch (error) {
      console.error(
        "Warehouse loading error:",
        error.response?.data || error.message,
      );

      Swal.fire(
        t("error"),
        error.response?.data?.message || t("inventoryWarehouseLoadError"),
        "error",
      );
    } finally {
      setRefreshing(false);
    }
  }, [getWarehouses, getAllWarehouseStocks, t]);

  useEffect(() => {
    initializeInventory();
  }, [initializeInventory]);

  // Whenever warehouse changes, fetch its stock
  useEffect(() => {
    if (selectedWarehouse) {
      getWarehouseStock(selectedWarehouse);
    } else {
      setStock([]);
    }
  }, [selectedWarehouse, getWarehouseStock]);

  // Refresh button
  const handleRefresh = async () => {
    await initializeInventory();

    if (selectedWarehouse) {
      await getWarehouseStock(selectedWarehouse);
    }
  };

  // Total stock of selected warehouse
  const selectedWarehouseTotal = useMemo(
    () => stock.reduce((total, item) => total + Number(item.Quantity || 0), 0),
    [stock],
  );

  // Unique products in selected warehouse
  const totalProducts = useMemo(() => {
    const ids = new Set(
      stock.map((item) => item.Product_ID?._id || item.Product_ID),
    );

    return ids.size;
  }, [stock]);

  // Total stock across all active warehouses
  const totalStockAll = useMemo(
    () =>
      allWarehouseStocks.reduce(
        (total, item) => total + Number(item.Quantity || 0),
        0,
      ),
    [allWarehouseStocks],
  );

  // View stock details
  const handleView = (item) => {
    setSelectedStock(item);
    setViewOpen(true);
  };

  // Open edit dialog
  const handleEdit = (item) => {
    setSelectedStock(item);
    setEditQuantity(String(item.Quantity ?? 0));
    setEditOpen(true);
  };

  // Update warehouse stock
  const handleUpdateStock = async () => {
    const quantity = Number(editQuantity);

    if (
      editQuantity.trim() === "" ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      Swal.fire(t("error"), t("inventoryValidQuantity"), "error");
      return;
    }

    if (!selectedStock?._id) {
      return;
    }

    try {
      setSaving(true);

      const res = await api.put(
        `/wp/warehouse-stock/update/${selectedStock._id}`,
        {
          Quantity: quantity,
        },
      );

      setEditOpen(false);

      await getWarehouseStock(selectedWarehouse);

      await getAllWarehouseStocks(warehouses);

      Swal.fire(
        t("success"),
        res.data.message || t("inventoryStockUpdated"),
        "success",
      );
    } catch (error) {
      Swal.fire(
        t("error"),
        error.response?.data?.message || t("inventoryUpdateError"),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  // Pagination
  const visibleStock = stock.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const summaryCards = [
    {
      title: t("inventoryTotalWarehouses"),
      value: warehouses.length,
      icon: <WarehouseOutlinedIcon sx={{ fontSize: 30 }} />,
      color: "#2563eb",
      background: "#eaf2ff",
    },
    {
      title: t("inventoryTotalProducts"),
      value: totalProducts,
      icon: <Inventory2OutlinedIcon sx={{ fontSize: 30 }} />,
      color: "#059669",
      background: "#e6f7ef",
    },
    {
      title: t("inventoryTotalStockAll"),
      value: totalStockAll,
      icon: <WidgetsOutlinedIcon sx={{ fontSize: 30 }} />,
      color: "#9333ea",
      background: "#f1eaff",
    },
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f7f7fc",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <PageHeader
          backPath="/admin/viewwerhouse"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("warehouse.viewWarehouses"),
              path : "/admin/viewwerhouse"

            },
            {
              label: t("inventoryPageTitle"),
            },
          ]}
        />

        {/* PAGE HEADER */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
            mt: 3,
            mb: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 58,
                height: 58,
                borderRadius: 2,
                bgcolor: "#2e7d32",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Inventory2OutlinedIcon sx={{ color: "#fff", fontSize: 32 }} />
            </Box>

            <Box>
              <Typography variant="h5" fontWeight={700} color="text.primary">
                {t("inventoryPageTitle")}
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {t("inventoryPageSubtitle")}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            startIcon={
              refreshing ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <RefreshIcon />
              )
            }
            onClick={handleRefresh}
            disabled={refreshing}
            sx={{
              bgcolor: "#5145e5",
              px: 3,
              py: 1.3,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                bgcolor: "#4338ca",
              },
            }}
          >
            {t("refresh")}
          </Button>
        </Box>

        {/* SUMMARY CARDS */}
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {summaryCards.map((card, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: card.background,
                  border: "1px solid #e0e0e0",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  minHeight: 118,
                }}
              >
                <Box
                  sx={{
                    width: 58,
                    height: 58,
                    borderRadius: 2,
                    bgcolor: card.color,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {card.icon}
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {card.title}
                  </Typography>

                  <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>
                    {card.value}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* MAIN CONTENT */}
        <Grid container spacing={2.5} sx={{alignItems:"stretch"}}>
          {/* LEFT SECTION */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.5 },
                border: "1px solid #e5e7eb",
                borderRadius: 3,
                height: "100%",
              }}
            >
              {/* WAREHOUSE SELECT */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 2,
                }}
              >
                <WarehouseOutlinedIcon color="primary" />

                <Typography variant="h6" fontWeight={700}>
                  {t("inventorySelectWarehouse")}
                </Typography>
              </Box>

              <FormControl fullWidth size="medium">
                <InputLabel id="warehouse-select-label">
                  {t("inventorySelectWarehouse")}
                </InputLabel>

                <Select
                  labelId="warehouse-select-label"
                  id="warehouse-select"
                  value={selectedWarehouse}
                  label={t("inventorySelectWarehouse")}
                  onChange={(event) => {
                    setSelectedWarehouse(event.target.value);
                    setPage(0);
                  }}
                  displayEmpty
                >
                  {warehouses.length === 0 && (
                    <MenuItem value="" disabled>
                      {t("inventoryNoWarehouses")}
                    </MenuItem>
                  )}

                  {warehouses.map((warehouse) => (
                    <MenuItem key={warehouse._id} value={warehouse._id}>
                      {warehouse.warehouseName} ({warehouse.warehouseCode})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Divider sx={{ my: 3 }} />

              {/* STOCK TABLE HEADER */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 2,
                }}
              >
                <Inventory2OutlinedIcon color="primary" />

                <Typography variant="h6" fontWeight={700}>
                  {t("inventoryStockDetails")}
                </Typography>
              </Box>

              <TableContainer
                sx={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 2,
                  overflowX: "auto",
                }}
              >
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f0f1f6" }}>
                      <TableCell sx={{ fontWeight: 700 }}>#</TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("inventoryProductImage")}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("inventoryProductName")}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("inventorySKU")}
                      </TableCell>

                      <TableCell sx={{ fontWeight: 700 }}>
                        {t("inventoryAvailableStock")}
                      </TableCell>

                      <TableCell align="center" sx={{ fontWeight: 700 }}>
                        {t("actions")}
                      </TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <CircularProgress size={28} sx={{ my: 3 }} />
                        </TableCell>
                      </TableRow>
                    ) : visibleStock.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <Typography color="text.secondary" sx={{ py: 4 }}>
                            {t("inventoryNoStock")}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleStock.map((item, index) => {
                        const product = item.Product_ID || {};

                        return (
                          <TableRow key={item._id} hover>
                            <TableCell>
                              {page * rowsPerPage + index + 1}
                            </TableCell>

                            <TableCell>
                              <Avatar
                                variant="rounded"
                                src={getImageUrl(product.productImage)}
                                alt={product.productName || ""}
                                sx={{
                                  width: 55,
                                  height: 55,
                                  border: "1px solid #eee",
                                  bgcolor: "#fff",
                                }}
                              >
                                <Inventory2OutlinedIcon />
                              </Avatar>
                            </TableCell>

                            <TableCell>
                              <Typography fontWeight={600}>
                                {product.productName || "-"}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {product.description || ""}
                              </Typography>
                            </TableCell>

                            <TableCell>
                              <Chip
                                label={product.sku || "-"}
                                variant="outlined"
                                size="small"
                              />
                            </TableCell>

                            <TableCell>
                              <Chip
                                label={item.Quantity ?? 0}
                                color="success"
                                sx={{
                                  minWidth: 65,
                                  fontWeight: 700,
                                }}
                              />
                            </TableCell>

                            <TableCell align="center">
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: 0.5,
                                }}
                              >
                                <Tooltip title={t("view")}>
                                  <IconButton
                                    color="primary"
                                    onClick={() => handleView(item)}
                                  >
                                    <VisibilityOutlinedIcon />
                                  </IconButton>
                                </Tooltip>

                                <Tooltip title={t("edit")}>
                                  <IconButton
                                    color="warning"
                                    onClick={() => handleEdit(item)}
                                  >
                                    <EditOutlinedIcon />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}

                    {!loading && stock.length > 0 && (
                      <TableRow sx={{ bgcolor: "#f5f3ff" }}>
                        <TableCell colSpan={4}>
                          <Typography fontWeight={700}>
                            Σ {t("inventorySelectedWarehouseTotal")}
                          </Typography>
                        </TableCell>

                        <TableCell colSpan={2}>
                          <Chip
                            color="primary"
                            label={selectedWarehouseTotal}
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>

                <TablePagination
                  component="div"
                  count={stock.length}
                  page={page}
                  onPageChange={(event, newPage) => setPage(newPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(event) => {
                    setRowsPerPage(Number(event.target.value));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  labelRowsPerPage={t("rowsPerPage")}
                />
              </TableContainer>
            </Paper>
          </Grid>

          {/* RIGHT WAREHOUSE INFORMATION */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                border: "1px solid #e5e7eb",
                borderRadius: 3,
                height: "100%",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 2.5,
                }}
              >
                <BusinessOutlinedIcon color="primary" />

                <Typography variant="h6" fontWeight={700}>
                  {t("inventoryWarehouseInformation")}
                </Typography>
              </Box>

              {warehouseDetail ? (
                <>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: "#f0edff",
                      borderRadius: 2,
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 65,
                        height: 65,
                        bgcolor: "#fff",
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <WarehouseOutlinedIcon
                        sx={{ fontSize: 38, color: "#1976d2" }}
                      />
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={700}>
                        {warehouseDetail.warehouseName}
                      </Typography>

                      <Chip
                        size="small"
                        label={warehouseDetail.status}
                        color="success"
                        sx={{ mt: 0.7 }}
                      />

                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {t("inventoryCode")}: {warehouseDetail.warehouseCode}
                      </Typography>
                    </Box>
                  </Box>

                  {[
                    {
                      icon: <LocationOnOutlinedIcon />,
                      label: t("inventoryAddress"),
                      value: warehouseDetail.address,
                    },
                    {
                      icon: <BusinessOutlinedIcon />,
                      label: t("inventoryCity"),
                      value: warehouseDetail.city,
                    },
                    {
                      icon: <MapOutlinedIcon />,
                      label: t("inventoryState"),
                      value: warehouseDetail.state,
                    },
                    {
                      icon: <WidgetsOutlinedIcon />,
                      label: t("inventoryPincode"),
                      value: warehouseDetail.pincode,
                    },
                    {
                      icon: <PersonOutlineIcon />,
                      label: t("inventoryContactPerson"),
                      value: warehouseDetail.contactPerson,
                    },
                    {
                      icon: <PhoneOutlinedIcon />,
                      label: t("inventoryContactNumber"),
                      value: warehouseDetail.contactNumber,
                    },
                  ].map((detail, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: "grid",
                        gridTemplateColumns:
                          "24px minmax(90px, 1fr) 10px minmax(0, 1.4fr)",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <Box sx={{ color: "text.secondary", display: "flex" }}>
                        {detail.icon}
                      </Box>

                      <Typography variant="body2">{detail.label}</Typography>

                      <Typography variant="body2">:</Typography>

                      <Typography
                        variant="body2"
                        fontWeight={500}
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {detail.value || "-"}
                      </Typography>
                    </Box>
                  ))}

                  <Divider sx={{ my: 2 }} />

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Typography fontWeight={600}>
                      {t("inventoryWarehouseTotalStock")}
                    </Typography>

                    <Typography variant="h5" fontWeight={700}>
                      {selectedWarehouseTotal}
                    </Typography>
                  </Box>
                </>
              ) : (
                <Box
                  sx={{
                    minHeight: 200,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography color="text.secondary">
                    {t("inventorySelectWarehouse")}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* VIEW DIALOG */}
        <Dialog
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle>{t("inventoryStockInformation")}</DialogTitle>

          <DialogContent dividers>
            {selectedStock && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Avatar
                    variant="rounded"
                    src={getImageUrl(selectedStock.Product_ID?.productImage)}
                    sx={{ width: 75, height: 75 }}
                  />

                  <Box>
                    <Typography fontWeight={700}>
                      {selectedStock.Product_ID?.productName || "-"}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {selectedStock.Product_ID?.sku || "-"}
                    </Typography>
                  </Box>
                </Box>

                <Divider />

                <Typography>
                  **{t("inventoryWarehouse")}:**{" "}
                  {warehouseDetail?.warehouseName || "-"}
                </Typography>

                <Typography>
                  **{t("inventoryAvailableStock")}:** {selectedStock.Quantity}
                </Typography>

                <Typography>
                  **{t("inventoryDescription")}:**{" "}
                  {selectedStock.Product_ID?.description || "-"}
                </Typography>
              </Box>
            )}
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setViewOpen(false)}>{t("close")}</Button>
          </DialogActions>
        </Dialog>

        {/* EDIT DIALOG */}
        <Dialog
          open={editOpen}
          onClose={() => !saving && setEditOpen(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle>{t("inventoryEditStock")}</DialogTitle>

          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {selectedStock?.Product_ID?.productName || ""}
            </Typography>

            <TextField
              fullWidth
              label={t("inventoryAvailableStock")}
              type="number"
              value={editQuantity}
              onChange={(event) => setEditQuantity(event.target.value)}
              slotProps={{ min: 0, step: 1 }}
            />
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setEditOpen(false)}
              disabled={saving}
              startIcon={<CloseIcon />}
            >
              {t("cancel")}
            </Button>

            <Button
              variant="contained"
              onClick={handleUpdateStock}
              disabled={saving}
              startIcon={
                saving ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <SaveOutlinedIcon />
                )
              }
            >
              {t("save")}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}
