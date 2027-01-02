
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";

import PageHeader from "../ReuseComponent/PageHeader";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import HistoryIcon from "@mui/icons-material/History";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

import AdminDrawer from "../Admin/AdminDrawer";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function ReciveStock() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [sellar, setsellar] = useState([]);
  const [selectedPO, setSelectedPO] = useState("");
  const [receiveQty, setReceiveQty] = useState({});
  const [selectedStatus, setSelectedStatus] = useState("");
  const [warehousedetail, setwarehousedetail] = useState(null);
  const [receiving, setReceiving] = useState(false);

  const locale = i18n.language?.startsWith("hi")
    ? "hi-IN"
    : i18n.language?.startsWith("gu")
      ? "gu-IN"
      : "en-IN";

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString(locale);
  };

  const selectedOrder = sellar.find(
    (item) => item._id === selectedPO
  );

  // Product ID normalization
  const getProductId = (productId) => {
    return productId?._id || productId;
  };

  const getStatusLabel = (status) => {
    const statusMap = {
      Draft: t("draft"),
      Ordered: t("stockStatusOrdered"),
      "Partially Received": t("stockStatusPartiallyReceived"),
      Received: t("stockStatusReceived"),
      Cancelled: t("stockStatusCancelled"),
    };

    return statusMap[status] || status || t("unknown");
  };

  // ================= LOAD PURCHASE ORDERS =================

  function getfindrecivetock() {
    api
      .get("/purchase/viewpurchaseorder")
      .then((res) => {
        setsellar(res.data.data || []);
      })
      .catch((er) => {
        Swal.fire(
          t("error"),
          er.response?.data?.message || t("receiveStockLoadError"),
          "error"
        );
      });
  }

  // ================= LOAD WAREHOUSE DETAILS =================

  function getfindwarehouse(id) {
    setwarehousedetail(null);

    if (!id) return;

    api
      .get(`/wp/warehouse/view/${id}`)
      .then((res) => {
        setwarehousedetail(res.data.data || null);
      })
      .catch((er) => {
        setwarehousedetail(null);
        console.log(er.message);
      });
  }

  useEffect(() => {
    getfindrecivetock();
  }, []);

  // ================= QUANTITY CALCULATIONS =================

  const totalOrdered =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(item.Quantity || 0),
      0
    ) || 0;

  const totalReceived =
    selectedOrder?.Products?.reduce(
      (sum, item) => sum + Number(item.Received_Quantity || 0),
      0
    ) || 0;

  const totalCurrentReceive =
    selectedOrder?.Products?.reduce(
      (sum, item) =>
        sum + Number(receiveQty[item._id] || 0),
      0
    ) || 0;

  const remainingQuantity = Math.max(
    totalOrdered - totalReceived - totalCurrentReceive,
    0
  );

  // ================= SELECT PURCHASE ORDER =================

  const handleSelectPO = (value) => {
    setSelectedPO(value);
    setReceiveQty({});
    setwarehousedetail(null);

    const order = sellar.find(
      (item) => item._id === value
    );

    setSelectedStatus(order?.Status || "");

    const warehouseId =
      order?.Warehouse_ID?._id ||
      order?.Warehouse_ID;

    getfindwarehouse(warehouseId);
  };

  // ================= RECEIVE QUANTITY CHANGE =================

  const handleReceiveQty = (id, value, pending) => {
    if (value === "") {
      setReceiveQty((prev) => ({
        ...prev,
        [id]: "",
      }));
      return;
    }

    const quantity = Number(value);

    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      quantity > pending
    ) {
      return;
    }

    setReceiveQty((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // ================= STATUS UPDATE =================

  const handlselectedstatus = async (id, status) => {
    if (!id) {
      Swal.fire("Error", t("receiveStockSelectOrderError"), "error");
      return;
    }

    if (!status) {
      Swal.fire("Error", t("receiveStockSelectStatusError"), "error");
      return;
    }

    if (!selectedOrder) return;

    if (selectedOrder.Status === "Cancelled") {
      Swal.fire("Error", t("receiveStockCancelledUpdateError"), "error");
      return;
    }

    if (selectedOrder.Status === "Received") {
      Swal.fire("Error", t("receiveStockReceivedUpdateError"), "error");
      return;
    }

    if (
      selectedOrder.Status === "Partially Received" &&
      status === "Cancelled"
    ) {
      Swal.fire("Error", t("receiveStockPartialCancelError"), "error");
      return;
    }

    if (["Partially Received", "Received"].includes(status)) {
      Swal.fire("Error", t("receiveStockAutomaticStatusError"), "error");
      return;
    }

    if (!["Ordered", "Cancelled"].includes(status)) {
      Swal.fire("Error", t("receiveStockInvalidStatusError"), "error");
      return;
    }

    try {
      if (status === "Cancelled") {
        const confirm = await Swal.fire({
          title: t("receiveStockCancelConfirmTitle"),
          text: t("receiveStockCancelConfirmMessage"),
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: t("receiveStockYesCancel"),
          cancelButtonText: t("no"),
          confirmButtonColor: "#d32f2f",
        });

        if (!confirm.isConfirmed) return;

        const res = await api.put(
          `/purchase/cancelpurchaseorder/${id}`,
          {
            Status: "Cancelled",
          }
        );

        setsellar((prev) =>
          prev.map((item) =>
            item._id === id
              ? { ...item, Status: "Cancelled" }
              : item
          )
        );

        setSelectedStatus("Cancelled");
        setReceiveQty({});

        await Swal.fire({
          title: t("receiveStockCancelledTitle"),
          text:
            res.data.message ||
            t("receiveStockCancelledSuccess"),
          icon: "success",
        });

        return;
      }

      const res = await api.put(
        `/purchase/updatepurchaseorder/${id}`,
        {
          Status: status,
        }
      );

      const updatedStatus =
        res.data.data?.Status || status;

      setsellar((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, Status: updatedStatus }
            : item
        )
      );

      setSelectedStatus(updatedStatus);

      await Swal.fire({
        title: t("success"),
        text:
          res.data.message ||
          t("receiveStockStatusUpdated"),
        icon: "success",
      });
    } catch (er) {
      Swal.fire({
        title: t("error"),
        text:
          er.response?.data?.message ||
          t("somethingWentWrong"),
        icon: "error",
      });
    }
  };

  // ================= CONFIRM RECEIVE STOCK =================

  const Handlrecivestock = async () => {
    if (!selectedOrder) {
      Swal.fire("Error", t("receiveStockSelectOrderError"), "error");
      return;
    }

    if (selectedStatus !== selectedOrder.Status) {
      Swal.fire(
        "Error!",
        t("receiveStockUpdateStatusFirst"),
        "error"
      );
      return;
    }

    if (
      !["Ordered", "Partially Received"].includes(
        selectedOrder.Status
      )
    ) {
      Swal.fire(
        "Error!",
        t("receiveStockSetOrderedStatus", {
          status: getStatusLabel(selectedOrder.Status),
        }),
        "error"
      );
      return;
    }

    // Create API payload
    const productsToReceive = selectedOrder.Products
      .filter(
        (item) =>
          Number(receiveQty[item._id] || 0) > 0
      )
      .map((item) => ({
        Product_ID: getProductId(item.Product_ID),
        Received_Quantity: Number(receiveQty[item._id]),
      }));

    if (productsToReceive.length === 0) {
      Swal.fire(
        "Error",
        t("receiveStockEnterQuantity"),
        "error"
      );
      return;
    }

    // Validate products and quantities
    for (const item of productsToReceive) {
      const product = selectedOrder.Products.find(
        (p) =>
          String(getProductId(p.Product_ID)) ===
          String(item.Product_ID)
      );

      if (!product) {
        Swal.fire(
          "Error",
          "Product not found in selected Purchase Order",
          "error"
        );
        return;
      }

      const pending =
        Number(product.Quantity) -
        Number(product.Received_Quantity || 0);

      if (
        !Number.isInteger(item.Received_Quantity) ||
        item.Received_Quantity < 1 ||
        item.Received_Quantity > pending
      ) {
        Swal.fire(
          "Error",
          t("receiveStockInvalidQuantity", {
            product: product.Product_Name,
            pending,
          }),
          "error"
        );
        return;
      }
    }

    try {
      const confirm = await Swal.fire({
        title: t("receiveStockConfirmTitle"),
        text: t("receiveStockConfirmMessage"),
        icon: "question",
        showCancelButton: true,
        confirmButtonText: t("receiveStockYesReceive"),
        cancelButtonText: t("cancel"),
        confirmButtonColor: "#2e7d32",
      });

      if (!confirm.isConfirmed) return;

      setReceiving(true);

      const res = await api.put(
        `/purchase/receivepurchaseorder/${selectedOrder._id}`,
        {
          Products: productsToReceive,
        }
      );

      const updatedOrder = res.data.data;

      if (updatedOrder) {
        setsellar((prev) =>
          prev.map((item) =>
            item._id === updatedOrder._id
              ? updatedOrder
              : item
          )
        );

        setSelectedStatus(updatedOrder.Status);
      }

      setReceiveQty({});

      await Swal.fire({
        title: t("success"),
        text:
          res.data.message ||
          t("receiveStockSuccess"),
        icon: "success",
        confirmButtonColor: "#2e7d32",
      });

      // Stay on the same page to view updated quantities.
    } catch (er) {
      Swal.fire({
        title: t("error"),
        text:
          er.response?.data?.message ||
          t("somethingWentWrong"),
        icon: "error",
        confirmButtonColor: "#d32f2f",
      });
    } finally {
      setReceiving(false);
    }
  };

  // ================= STATUS CHIP =================

  const getStatusColor = (status) => {
    switch (status) {
      case "Received":
        return {
          bgcolor: "#e7f7ed",
          color: "#21834b",
        };

      case "Cancelled":
        return {
          bgcolor: "#fdecec",
          color: "#d14343",
        };

      case "Partially Received":
        return {
          bgcolor: "#fff4df",
          color: "#bd790c",
        };

      case "Ordered":
        return {
          bgcolor: "#e9f3ff",
          color: "#2685e8",
        };

      default:
        return {
          bgcolor: "#eeecff",
          color: "#6254e8",
        };
    }
  };

  const cardStyle = {
    p: { xs: 2, sm: 2.5, md: 3 },
    borderRadius: 3,
    border: "1px solid #e7e8f0",
    boxShadow: "0 4px 18px rgba(30,35,90,0.035)",
    height: "100%",
    boxSizing: "border-box",
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          bgcolor: "#f7f7fc",
          p: { xs: 1.5, sm: 2, md: 3, lg: 3.5 },
          boxSizing: "border-box",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          title={t("receiveStockPageTitle")}
          subtitle={t("receiveStockPageSubtitle")}
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            {
              label: t("purchaseOrder"),
              path: "/admin/viewpurchaseorder",
            },
            { label: t("receiveStockBreadcrumb") },
          ]}
        />

        {/* PURCHASE ORDER STATUS */}

        <Paper elevation={0} sx={{ ...cardStyle, mb: 3 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "#eeecff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <DescriptionOutlinedIcon sx={{ color: "#6254e8" }} />
            </Box>

            <Box>
              <Typography fontWeight={750} fontSize={17} color="#202342">
                {t("receiveStockOrderStatus")}
              </Typography>
              <Typography fontSize={12} color="#9295a7">
                {t("receiveStockOrderStatusSubtitle")}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, sm: 6, md: 5 }}>
              <FormControl fullWidth>
                <InputLabel>
                  {t("receiveStockSelectOrder")}
                </InputLabel>

                <Select
                  value={selectedPO}
                  label={t("receiveStockSelectOrder")}
                  onChange={(e) =>
                    handleSelectPO(e.target.value)
                  }
                  sx={{
                    borderRadius: 2,
                    bgcolor: "#fafaff",
                  }}
                >
                  {sellar.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.PO_Number} |{" "}
                      {item.Wholesaler_ID?.Wholesaler_Name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel>
                  {t("receiveStockSelectStatus")}
                </InputLabel>

                <Select
                  value={selectedStatus}
                  label={t("receiveStockSelectStatus")}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value)
                  }
                  disabled={
                    !selectedOrder ||
                    ["Received", "Cancelled"].includes(
                      selectedOrder.Status
                    )
                  }
                  sx={{
                    borderRadius: 2,
                    bgcolor: "#fafaff",
                  }}
                >
                  <MenuItem value="Draft">
                    {t("draft")}
                  </MenuItem>

                  <MenuItem value="Ordered">
                    {t("stockStatusOrdered")}
                  </MenuItem>

                  <MenuItem value="Partially Received">
                    {t("stockStatusPartiallyReceived")}
                  </MenuItem>

                  <MenuItem value="Cancelled">
                    {t("stockStatusCancelled")}
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 3 }}>
              <Button
                fullWidth
                variant="contained"
                disabled={
                  !selectedPO ||
                  selectedStatus === selectedOrder?.Status ||
                  ["Received", "Cancelled"].includes(
                    selectedOrder?.Status
                  )
                }
                onClick={() =>
                  handlselectedstatus(
                    selectedPO,
                    selectedStatus
                  )
                }
                sx={{
                  height: 56,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#6254e8",
                  boxShadow: "0 4px 12px rgba(98,84,232,0.18)",
                  "&:hover": { bgcolor: "#5142c5" },
                  "&.Mui-disabled": {
                    bgcolor: "#e7e7ed",
                    color: "#999",
                  },
                }}
              >
                {t("receiveStockUpdateStatusButton")}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* ORDER & SUPPLIER DETAILS */}

        <Grid
          container
          spacing={{ xs: 2, md: 3 }}
          sx={{ mb: 3, alignItems: "stretch" }}
        >
          <Grid size={{ xs: 12, md: 7 }}>
            <Paper elevation={0} sx={cardStyle}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2,
                    bgcolor: "#eeecff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <DescriptionOutlinedIcon sx={{ color: "#6254e8" }} />
                </Box>

                <Box>
                  <Typography fontWeight={750} fontSize={17} color="#202342">
                    {t("receiveStockOrderInformation")}
                  </Typography>
                  <Typography fontSize={12} color="#9295a7">
                    {t("receiveStockOrderInformationSubtitle")}
                  </Typography>
                </Box>
              </Box>

              <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                {[
                  {
                    label: t("receiveStockPONumber"),
                    value: selectedOrder?.PO_Number,
                  },
                  {
                    label: t("orderDate"),
                    value: formatDate(selectedOrder?.Order_Date),
                  },
                  {
                    label: t("expectedDeliveryDate"),
                    value: formatDate(
                      selectedOrder?.Expected_Delivery_Date
                    ),
                  },
                  {
                    label: "Warehouse",
                    value: warehousedetail?.warehouseName,
                  },
                  {
                    label: "Warehouse Address",
                    value: warehousedetail?.address,
                  },
                  {
                    label: "Warehouse Person",
                    value: warehousedetail?.contactPerson,
                  },
                ].map((item) => (
                  <Grid size={{ xs: 12, sm: 4 }} key={item.label}>
                    <Box
                      sx={{
                        p: 2,
                        bgcolor: "#f8f8fd",
                        borderRadius: 2,
                        minHeight: 85,
                        height: "100%",
                        boxSizing: "border-box",
                      }}
                    >
                      <Typography
                        fontSize={12}
                        color="#9295a7"
                        mb={1}
                      >
                        {item.label}
                      </Typography>

                      <Typography
                        fontSize={14}
                        fontWeight={700}
                        color="#252744"
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {item.value || "-"}
                      </Typography>
                    </Box>
                  </Grid>
                ))}

                <Grid size={12}>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: "#f8f8fd",
                      borderRadius: 2,
                    }}
                  >
                    <Typography
                      fontSize={12}
                      color="#9295a7"
                      mb={1}
                    >
                      {t("receiveStockCurrentPOStatus")}
                    </Typography>

                    <Chip
                      label={
                        selectedOrder
                          ? getStatusLabel(selectedOrder.Status)
                          : t("receiveStockNotSelected")
                      }
                      size="small"
                      sx={{
                        ...getStatusColor(selectedOrder?.Status),
                        fontWeight: 700,
                        borderRadius: 1.5,
                      }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* SUPPLIER DETAILS */}

          <Grid size={{ xs: 12, md: 5 }}>
            <Paper elevation={0} sx={cardStyle}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2,
                    bgcolor: "#e9f3ff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <BusinessOutlinedIcon sx={{ color: "#2685e8" }} />
                </Box>

                <Box>
                  <Typography fontWeight={750} fontSize={17} color="#202342">
                    {t("supplierDetails")}
                  </Typography>
                  <Typography fontSize={12} color="#9295a7">
                    {t("receiveStockSupplierSubtitle")}
                  </Typography>
                </Box>
              </Box>

              <Typography
                fontWeight={750}
                fontSize={17}
                color="#252744"
                mb={2}
                sx={{ overflowWrap: "anywhere" }}
              >
                {selectedOrder?.Wholesaler_ID?.Wholesaler_Name || "-"}
              </Typography>

              {[
                {
                  label: t("companyName"),
                  value: selectedOrder?.Wholesaler_ID?.Company_Name,
                },
                {
                  label: t("contactPerson"),
                  value: selectedOrder?.Wholesaler_ID?.Contact_person,
                },
                {
                  label: t("mobileNumber"),
                  value: selectedOrder?.Wholesaler_ID?.Mobile_number,
                },
                {
                  label: t("email"),
                  value: selectedOrder?.Wholesaler_ID?.Email,
                },
                {
                  label: t("address"),
                  value: selectedOrder?.Wholesaler_ID?.Address,
                },
              ].map((item, index) => (
                <React.Fragment key={item.label}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 2,
                      py: 1.3,
                    }}
                  >
                    <Typography
                      fontSize={13}
                      color="#9295a7"
                      sx={{ flexShrink: 0 }}
                    >
                      {item.label}
                    </Typography>

                    <Typography
                      fontSize={13}
                      fontWeight={600}
                      color="#30334d"
                      sx={{
                        textAlign: "right",
                        overflowWrap: "anywhere",
                        minWidth: 0,
                      }}
                    >
                      {item.value || "-"}
                    </Typography>
                  </Box>

                  {index !== 4 && (
                    <Divider sx={{ borderColor: "#f0f0f5" }} />
                  )}
                </React.Fragment>
              ))}
            </Paper>
          </Grid>
        </Grid>

        {/* PRODUCT RECEIVING TABLE */}

        <Paper
          elevation={0}
          sx={{ ...cardStyle, mb: 3, height: "auto" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 2,
              mb: 3,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  bgcolor: "#e9f3ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Inventory2OutlinedIcon sx={{ color: "#2685e8" }} />
              </Box>

              <Box>
                <Typography fontWeight={750} fontSize={17} color="#202342">
                  {t("receiveStockProductDetails")}
                </Typography>
                <Typography fontSize={12} color="#9295a7">
                  {t("receiveStockProductDetailsSubtitle")}
                </Typography>
              </Box>
            </Box>

            {selectedOrder && (
              <Chip
                label={t("receiveStockProductCount", {
                  count: selectedOrder.Products?.length || 0,
                })}
                size="small"
                sx={{
                  bgcolor: "#eeecff",
                  color: "#6254e8",
                  fontWeight: 700,
                }}
              />
            )}
          </Box>

          <TableContainer
            sx={{
              width: "100%",
              overflowX: "auto",
              border: "1px solid #ededf4",
              borderRadius: 2,
              "&::-webkit-scrollbar": { height: 6 },
              "&::-webkit-scrollbar-thumb": {
                bgcolor: "#c9c5ed",
                borderRadius: 5,
              },
            }}
          >
            <Table sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#eeecff",
                    "& th": {
                      fontWeight: 750,
                      color: "#444266",
                      fontSize: 13,
                      py: 2,
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #e5e2ff",
                    },
                  }}
                >
                  {[
                    "#",
                    t("productName"),
                    t("receiveStockOrderedQty"),
                    t("receiveStockReceivedQty"),
                    t("receiveStockPendingQty"),
                    t("receiveStockReceiveNow"),
                  ].map((heading) => (
                    <TableCell key={heading}>
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              {selectedOrder &&
                ["Ordered", "Partially Received", "Received"].includes(
                  selectedOrder.Status
                ) && (
                  <TableBody>
                    {selectedOrder.Products?.map((item, index) => {
                      const alreadyReceived = Number(
                        item.Received_Quantity || 0
                      );

                      const pending =
                        Number(item.Quantity) - alreadyReceived;

                      return (
                        <TableRow
                          key={item._id}
                          sx={{
                            "& td": {
                              py: 2,
                              fontSize: 13,
                              borderBottom: "1px solid #f0f0f5",
                            },
                            "&:hover": {
                              bgcolor: "#fafaff",
                            },
                          }}
                        >
                          <TableCell>
                            <Typography
                              fontWeight={600}
                              color="#9295a7"
                            >
                              {index + 1}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography
                              fontWeight={700}
                              color="#30334d"
                            >
                              {item.Product_Name}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography fontWeight={600}>
                              {item.Quantity}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography
                              fontWeight={700}
                              color="#21834b"
                            >
                              {alreadyReceived}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Chip
                              size="small"
                              label={pending}
                              sx={{
                                bgcolor:
                                  pending > 0
                                    ? "#fff4df"
                                    : "#e7f7ed",
                                color:
                                  pending > 0
                                    ? "#bd790c"
                                    : "#21834b",
                                fontWeight: 700,
                                borderRadius: 1.5,
                              }}
                            />
                          </TableCell>

                          <TableCell>
                            <TextField
                              type="number"
                              size="small"
                              value={receiveQty[item._id] || ""}
                              placeholder={t(
                                "receiveStockQuantityPlaceholder"
                              )}
                              onChange={(e) =>
                                handleReceiveQty(
                                  item._id,
                                  e.target.value,
                                  pending
                                )
                              }
                              slotProps={{
                                htmlInput: {
                                  min: 0,
                                  max: pending,
                                  step: 1,
                                },
                              }}
                              disabled={
                                pending <= 0 ||
                                selectedOrder.Status === "Received" ||
                                receiving
                              }
                              sx={{
                                width: { xs: 120, sm: 145 },
                                "& .MuiOutlinedInput-root": {
                                  borderRadius: 2,
                                  bgcolor: "#fafaff",
                                },
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                )}
            </Table>
          </TableContainer>

          {!selectedOrder && (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <Inventory2OutlinedIcon
                sx={{
                  fontSize: 45,
                  color: "#c8c8d8",
                  mb: 1,
                }}
              />

              <Typography fontWeight={700} color="#777b91">
                {t("receiveStockNoOrderSelected")}
              </Typography>

              <Typography
                fontSize={13}
                color="#a0a2b2"
                mt={0.5}
              >
                {t("receiveStockSelectOrderToView")}
              </Typography>
            </Box>
          )}

          {selectedOrder &&
            !["Ordered", "Partially Received", "Received"].includes(
              selectedOrder.Status
            ) && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography fontWeight={600} color="#777b91">
                  {t("receiveStockCurrentStatus", {
                    status: getStatusLabel(selectedOrder.Status),
                  })}
                </Typography>

                <Typography
                  fontSize={13}
                  color="#a0a2b2"
                  mt={1}
                >
                  {t("receiveStockUpdateToOrdered")}
                </Typography>
              </Box>
            )}
        </Paper>

        {/* RECEIVING SUMMARY */}

        <Paper
          elevation={0}
          sx={{ ...cardStyle, mb: 3, height: "auto" }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              mb: 3,
            }}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: "#e9f3ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <HistoryIcon sx={{ color: "#2685e8" }} />
            </Box>

            <Box>
              <Typography fontWeight={750} fontSize={17} color="#202342">
                {t("receiveStockSummary")}
              </Typography>
              <Typography fontSize={12} color="#9295a7">
                {t("receiveStockSummarySubtitle")}
              </Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            {[
              {
                label: t("receiveStockTotalOrdered"),
                value: totalOrdered,
                color: "#6254e8",
                bg: "#eeecff",
              },
              {
                label: t("receiveStockAlreadyReceived"),
                value: totalReceived,
                color: "#21834b",
                bg: "#e7f7ed",
              },
              {
                label: t("receiveStockCurrentReceive"),
                value: totalCurrentReceive,
                color: "#2685e8",
                bg: "#e9f3ff",
              },
              {
                label: t("receiveStockRemainingQuantity"),
                value: remainingQuantity,
                color: "#bd790c",
                bg: "#fff4df",
              },
            ].map((item) => (
              <Grid
                size={{ xs: 12, sm: 6, md: 3 }}
                key={item.label}
              >
                <Box
                  sx={{
                    p: 2.5,
                    height: "100%",
                    boxSizing: "border-box",
                    borderRadius: 2.5,
                    bgcolor: item.bg,
                    border: "1px solid",
                    borderColor: `${item.color}25`,
                  }}
                >
                  <Typography
                    fontSize={12}
                    fontWeight={600}
                    color="#777b91"
                    mb={1.5}
                  >
                    {item.label}
                  </Typography>

                  <Typography
                    fontSize={{ xs: 26, sm: 30 }}
                    fontWeight={800}
                    color={item.color}
                  >
                    {item.value}
                  </Typography>

                  <Typography
                    fontSize={11}
                    color="#85899e"
                    mt={0.5}
                  >
                    {t("receiveStockUnits")}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* FOOTER ACTIONS */}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: 3,
            border: "1px solid #e5e5f2",
            display: "flex",
            flexDirection: {
              xs: "column-reverse",
              sm: "row",
            },
            justifyContent: "space-between",
            alignItems: {
              xs: "stretch",
              sm: "center",
            },
            gap: 2,
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <Button
            fullWidth
            variant="outlined"
            startIcon={<DescriptionOutlinedIcon />}
            onClick={() =>
              navigate("/admin/viewpurchaseorder")
            }
            sx={{
              maxWidth: { sm: 240 },
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1.4,
              fontWeight: 700,
              borderColor: "#d8d8e8",
              color: "#555773",
              "&:hover": {
                borderColor: "#6254e8",
                bgcolor: "#f8f7ff",
              },
            }}
          >
            {t("receiveStockViewPurchaseOrder")}
          </Button>

          <Button
            fullWidth
            variant="contained"
            startIcon={<CheckCircleOutlineIcon />}
            disabled={
              receiving ||
              !selectedPO ||
              totalCurrentReceive <= 0 ||
              !["Ordered", "Partially Received"].includes(
                selectedOrder?.Status
              )
            }
            onClick={Handlrecivestock}
            sx={{
              maxWidth: { sm: 270 },
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1.4,
              fontWeight: 700,
              bgcolor: "#6254e8",
              boxShadow: "0 5px 15px rgba(98,84,232,0.2)",
              "&:hover": {
                bgcolor: "#5142c5",
              },
              "&.Mui-disabled": {
                bgcolor: "#e7e7ed",
                color: "#999",
              },
            }}
          >
            {receiving
              ? "Receiving..."
              : t("receiveStockConfirmButton")}
          </Button>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
