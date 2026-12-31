import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import AdminDrawer from "../Admin/AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";
import api from "../axiosInstance";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import InputAdornment from "@mui/material/InputAdornment";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import PauseCircleOutlineIcon from "@mui/icons-material/PauseCircleOutlined";
import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

export default function Viewcoupan() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const [coupan, setcoupan] = useState([]);
  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);
  const [serchdeta, setserchdeta] = useState("");
  const [status, setstatus] = useState("All");
  const [loading, setloading] = useState(true);

  const [openedit, setopenedit] = useState(false);
  const [editloading, seteditloading] = useState(false);
  const [editid, seteditid] = useState("");

  const [editcoupan, seteditcoupan] = useState({
    couponCode: "",
    discountType: "",
    discountValue: "",
    minOrderAmount: "",
    maxDiscount: "",
    startDate: "",
    expiryDate: "",
    usageLimit: "",
    isActive: true,
  });

  const getallcoupan = () => {
    setloading(true);

    api
      .get("/coupan/all")
      .then((res) => {
        setcoupan(res.data.data || []);
      })
      .catch((er) => {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5sb2coZXIp__*/;
      })
      .finally(() => {
        setloading(false);
      });
  };

  useEffect(() => {
    getallcoupan();
  }, []);

  const filtercoupan = useMemo(() => {
    return coupan.filter((item) => {
      const searchmatch = item.couponCode
        ?.toLowerCase()
        .includes(serchdeta.toLowerCase());

      const statusmatch =
        status === "All" ||
        (status === "Active" && item.isActive === true) ||
        (status === "Inactive" && item.isActive === false);

      return searchmatch && statusmatch;
    });
  }, [coupan, serchdeta, status]);

  const totalcoupan = coupan.length;
  const activecoupan = coupan.filter((item) => item.isActive).length;
  const inactivecoupan = coupan.filter((item) => !item.isActive).length;

  const totalusage = coupan.reduce(
    (total, item) => total + Number(item.usedCount || 0),
    0,
  );

  const formatdate = (date) => {
    if (!date) return "-";

    const locale =
      i18n.language === "hi"
        ? "hi-IN"
        : i18n.language === "gu"
          ? "gu-IN"
          : "en-IN";

    return new Date(date).toLocaleDateString(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getinputdate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-");
  };

  const handlereset = () => {
    setserchdeta("");
    setstatus("All");
    setpage(0);
  };

  const handlestatus = (item) => {
    const newstatus = !item.isActive;

    Swal.fire({
      title: newstatus
        ? t("viewCouponActivateQuestion")
        : t("viewCouponDeactivateQuestion"),
      text: t("viewCouponConfirmStatusChange", {
        action: newstatus
          ? t("viewCouponActivate")
          : t("viewCouponDeactivate"),
        code: item.couponCode,
      }),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("viewCouponYesContinue"),
      cancelButtonText: t("cancel"),
      confirmButtonColor: "#4f46e5",
    }).then((result) => {
      if (result.isConfirmed) {
        api
          .patch(`/coupan/status/${item._id}`, {
            status: newstatus,
          })
          .then((res) => {
            Swal.fire({
              icon: "success",
              title: t("viewCouponStatusUpdated"),
              text:
                res.data.message || t("viewCouponStatusUpdatedSuccessfully"),
              confirmButtonColor: "#4f46e5",
            });

            getallcoupan();
          })
          .catch((er) => {
            Swal.fire({
              icon: "error",
              title: t("viewCouponFailed"),
              text:
                er.response?.data?.message ||
                t("viewCouponUnableToUpdateStatus"),
              confirmButtonColor: "#4f46e5",
            });
          });
      }
    });
  };

  const handledelete = (item) => {
    Swal.fire({
      title: t("viewCouponDeleteQuestion"),
      text: t("viewCouponConfirmDelete", { code: item.couponCode }),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("viewCouponYesDelete"),
      cancelButtonText: t("cancel"),
      confirmButtonColor: "#dc2626",
    }).then((result) => {
      if (result.isConfirmed) {
        api
          .delete(`/coupan/delete/${item._id}`)
          .then((res) => {
            Swal.fire({
              icon: "success",
              title: t("viewCouponDeleted"),
              text: res.data.message || t("viewCouponDeletedSuccessfully"),
              confirmButtonColor: "#4f46e5",
            });

            getallcoupan();
          })
          .catch((er) => {
            Swal.fire({
              icon: "error",
              title: t("viewCouponFailed"),
              text:
                er.response?.data?.message ||
                t("viewCouponUnableToDelete"),
              confirmButtonColor: "#4f46e5",
            });
          });
      }
    });
  };

  const handleedit = (item) => {
    seteditid(item._id);

    seteditcoupan({
      couponCode: item.couponCode || "",
      discountType: item.discountType || "",
      discountValue: item.discountValue ?? "",
      minOrderAmount: item.minOrderAmount ?? "",
      maxDiscount: item.maxDiscount ?? "",
      startDate: getinputdate(item.startDate),
      expiryDate: getinputdate(item.expiryDate),
      usageLimit: item.usageLimit ?? "",
      isActive: item.isActive ?? true,
    });

    setopenedit(true);
  };

  const handleeditchange = (e) => {
    const { name, value } = e.target;

    seteditcoupan((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlesaveedit = (e) => {
    e.preventDefault();

    if (
      !editcoupan.couponCode.trim() ||
      !editcoupan.discountType ||
      editcoupan.discountValue === "" ||
      editcoupan.minOrderAmount === "" ||
      editcoupan.usageLimit === "" ||
      !editcoupan.startDate ||
      !editcoupan.expiryDate
    ) {
      Swal.fire({
        icon: "warning",
        title: t("validationError"),
        text: t("viewCouponFillRequiredFields"),
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    if (
      Number(editcoupan.discountValue) <= 0 ||
      Number(editcoupan.minOrderAmount) < 0 ||
      Number(editcoupan.usageLimit) < 1 ||
      (editcoupan.maxDiscount !== "" &&
        Number(editcoupan.maxDiscount) < 0)
    ) {
      Swal.fire({
        icon: "warning",
        title: t("viewCouponInvalidValues"),
        text: t("viewCouponEnterValidAmountsAndUsage"),
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    if (
      editcoupan.discountType === "Percentage" &&
      Number(editcoupan.discountValue) > 100
    ) {
      Swal.fire({
        icon: "warning",
        title: t("viewCouponInvalidDiscount"),
        text: t("viewCouponPercentageCannotExceed100"),
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    if (new Date(editcoupan.expiryDate) <= new Date(editcoupan.startDate)) {
      Swal.fire({
        icon: "warning",
        title: t("viewCouponInvalidDates"),
        text: t("viewCouponExpiryMustBeAfterStart"),
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    const updatedata = {
      ...editcoupan,
      couponCode: editcoupan.couponCode.trim().toUpperCase(),
      discountValue: Number(editcoupan.discountValue),
      minOrderAmount: Number(editcoupan.minOrderAmount),
      maxDiscount:
        editcoupan.maxDiscount === ""
          ? null
          : Number(editcoupan.maxDiscount),
      usageLimit: Number(editcoupan.usageLimit),
    };

    seteditloading(true);

    api
      .put(`/coupan/update/${editid}`, updatedata)
      .then((res) => {
        Swal.fire({
          icon: "success",
          title: t("viewCouponUpdated"),
          text: res.data.message || t("viewCouponUpdatedSuccessfully"),
          confirmButtonColor: "#4f46e5",
        });

        setopenedit(false);
        getallcoupan();
      })
      .catch((er) => {
        Swal.fire({
          icon: "error",
          title: t("viewCouponUpdateFailed"),
          text:
            er.response?.data?.message ||
            t("viewCouponUnableToUpdate"),
          confirmButtonColor: "#4f46e5",
        });
      })
      .finally(() => {
        seteditloading(false);
      });
  };

  const handlecloseedit = () => {
    if (!editloading) setopenedit(false);
  };

  const handleviewusage = (id) => {
    navigate(`/admin/viewsingle/${id}`);
  };

  const summarycard = [
    {
      title: t("viewCouponTotalCoupons"),
      count: totalcoupan,
      icon: <ConfirmationNumberOutlinedIcon />,
      color: "#6366f1",
      bgcolor: "#eef2ff",
    },
    {
      title: t("viewCouponActiveCoupons"),
      count: activecoupan,
      icon: <CheckCircleOutlineIcon />,
      color: "#059669",
      bgcolor: "#ecfdf5",
    },
    {
      title: t("viewCouponInactiveCoupons"),
      count: inactivecoupan,
      icon: <PauseCircleOutlineIcon />,
      color: "#e11d48",
      bgcolor: "#fff1f2",
    },
    {
      title: t("viewCouponTotalUsage"),
      count: totalusage,
      icon: <BarChartOutlinedIcon />,
      color: "#d97706",
      bgcolor: "#fffbeb",
    },
  ];

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          p: { xs: 2, sm: 3, md: 4 },
          bgcolor: "#f8fafc",
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: t("dashboard"), path: "/admin/home" },
            { label: t("viewCouponBreadcrumb") },
          ]}
        />

        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            border: "1px solid #e5e7eb",
            bgcolor: "#ffffff",
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Box
                sx={{
                  bgcolor: "#4f46e5",
                  color: "white",
                  borderRadius: 2,
                  p: 1.3,
                  display: "flex",
                }}
              >
                <ConfirmationNumberOutlinedIcon sx={{ fontSize: 38 }} />
              </Box>

              <Box>
                <Typography variant="h5" fontWeight={800} color="#111827">
                  {t("viewCouponManagement")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("viewCouponManagementDescription")}
                </Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate("/admin/addcoupan")}
              sx={{
                bgcolor: "#4f46e5",
                textTransform: "none",
                fontWeight: 700,
                px: 3,
                py: 1.2,
                borderRadius: 2,
                "&:hover": { bgcolor: "#4338ca" },
              }}
            >
              {t("viewCouponAddCoupon")}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={2}>
            {summarycard.map((item) => (
              <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={item.title}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: item.bgcolor,
                    border: "1px solid",
                    borderColor: `${item.color}20`,
                    height: "100%",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: "50%",
                        bgcolor: `${item.color}18`,
                        color: item.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {React.cloneElement(item.icon, {
                        sx: { fontSize: 28 },
                      })}
                    </Box>

                    <Box>
                      <Typography variant="h5" fontWeight={800} color="#111827">
                        {item.count}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.title}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Box
            sx={{
              mt: 8,
              mb: 3,
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder={t("viewCouponSearchPlaceholder")}
              value={serchdeta}
              onChange={(e) => {
                setserchdeta(e.target.value);
                setpage(0);
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              select
              size="small"
              value={status}
              onChange={(e) => {
                setstatus(e.target.value);
                setpage(0);
              }}
              sx={{ minWidth: { xs: "100%", md: 190 } }}
              label={t("viewCouponStatusLabel")}
            >
              <MenuItem value="All">{t("allStatus")}</MenuItem>
              <MenuItem value="Active">{t("viewCouponActive")}</MenuItem>
              <MenuItem value="Inactive">{t("viewCouponInactive")}</MenuItem>
            </TextField>

            <Button
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={handlereset}
              sx={{
                minWidth: 110,
                textTransform: "none",
                borderRadius: 2,
                fontWeight: 600,
              }}
            >
              {t("reset")}
            </Button>
          </Box>

          <TableContainer
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: 2,
              overflowX: "auto",
            }}
          >
            <Table sx={{ minWidth: 1050 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#eef2ff",
                    "& th": {
                      fontWeight: 800,
                      color: "#1e293b",
                      whiteSpace: "nowrap",
                      py: 2,
                    },
                  }}
                >
                  <TableCell>#</TableCell>
                  <TableCell>{t("viewCouponCode")}</TableCell>
                  <TableCell>{t("viewCouponDiscountType")}</TableCell>
                  <TableCell>{t("viewCouponDiscountValue")}</TableCell>
                  <TableCell>{t("viewCouponMinimumOrder")}</TableCell>
                  <TableCell>{t("viewCouponMaximumDiscount")}</TableCell>
                  <TableCell>{t("status")}</TableCell>
                  <TableCell>{t("viewCouponUsage")}</TableCell>
                  <TableCell>{t("viewCouponExpiryDate")}</TableCell>
                  <TableCell align="center">{t("actions")}</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      <CircularProgress
                        size={32}
                        sx={{ my: 4, color: "#4f46e5" }}
                      />
                      <Typography color="text.secondary">
                        {t("viewCouponLoading")}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filtercoupan.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} align="center">
                      <Box sx={{ py: 5 }}>
                        <ConfirmationNumberOutlinedIcon
                          sx={{ fontSize: 48, color: "#9ca3af" }}
                        />
                        <Typography fontWeight={700} sx={{ mt: 1 }}>
                          {t("viewCouponNoCouponsFound")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {t("viewCouponTryChangingSearchOrFilter")}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtercoupan
                    .slice(page * rowperpage, page * rowperpage + rowperpage)
                    .map((item, index) => (
                      <TableRow
                        key={item._id}
                        hover
                        sx={{
                          "& td": {
                            py: 1.8,
                            whiteSpace: "nowrap",
                          },
                          "&:hover": { bgcolor: "#f8fafc" },
                        }}
                      >
                        <TableCell>
                          {page * rowperpage + index + 1}
                        </TableCell>

                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <ConfirmationNumberOutlinedIcon
                              sx={{ color: "#6366f1" }}
                            />
                            <Typography fontWeight={700}>
                              {item.couponCode}
                            </Typography>
                          </Box>
                        </TableCell>

                        <TableCell>
                          {item.discountType === "Percentage"
                            ? t("viewCouponPercentage")
                            : t("viewCouponFixed")}
                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={600}>
                            {item.discountType === "Percentage"
                              ? `${item.discountValue}%`
                              : `₹${item.discountValue}`}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          ₹
                          {Number(item.minOrderAmount || 0).toLocaleString(
                            "en-IN",
                          )}
                        </TableCell>

                        <TableCell>
                          {item.maxDiscount !== null &&
                          item.maxDiscount !== undefined &&
                          item.maxDiscount !== ""
                            ? `₹${Number(item.maxDiscount).toLocaleString(
                                "en-IN",
                              )}`
                            : "-"}
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={
                              item.isActive
                                ? t("viewCouponActive")
                                : t("viewCouponInactive")
                            }
                            sx={{
                              fontWeight: 700,
                              bgcolor: item.isActive ? "#d1fae5" : "#e5e7eb",
                              color: item.isActive ? "#047857" : "#475569",
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Typography fontWeight={600}>
                            {item.usedCount || 0} / {item.usageLimit}
                          </Typography>
                        </TableCell>

                        <TableCell>{formatdate(item.expiryDate)}</TableCell>

                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 0.5,
                            }}
                          >
                            <Tooltip
                              title={
                                item.isActive
                                  ? t("viewCouponDeactivate")
                                  : t("viewCouponActivate")
                              }
                            >
                              <IconButton
                                size="small"
                                onClick={() => handlestatus(item)}
                                sx={{
                                  color: item.isActive ? "#059669" : "#64748b",
                                }}
                              >
                                {item.isActive ? (
                                  <PauseCircleOutlineIcon />
                                ) : (
                                  <CheckCircleOutlineIcon />
                                )}
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t("viewCouponEdit")}>
                              <IconButton
                                size="small"
                                onClick={() => handleedit(item)}
                                sx={{ color: "#4f46e5" }}
                              >
                                <EditOutlinedIcon />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t("viewCouponUsageDetails")}>
                              <IconButton
                                size="small"
                                onClick={() => handleviewusage(item._id)}
                                sx={{ color: "#0891b2" }}
                              >
                                <VisibilityOutlinedIcon />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title={t("viewCouponDelete")}>
                              <IconButton
                                size="small"
                                onClick={() => handledelete(item)}
                                sx={{ color: "#dc2626" }}
                              >
                                <DeleteOutlineIcon />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {!loading && (
            <TablePagination
              component="div"
              count={filtercoupan.length}
              page={page}
              onPageChange={(event, newpage) => setpage(newpage)}
              rowsPerPage={rowperpage}
              onRowsPerPageChange={(event) => {
                setrowperpage(parseInt(event.target.value, 10));
                setpage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ mt: 1 }}
            />
          )}
        </Paper>

        <Dialog
          open={openedit}
          onClose={handlecloseedit}
          fullWidth
          maxWidth="md"
          PaperProps={{
            sx: {
              borderRadius: 3,
              p: { xs: 0.5, sm: 1 },
            },
          }}
        >
          <DialogTitle>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Box
                  sx={{
                    bgcolor: "#eef2ff",
                    color: "#4f46e5",
                    p: 1,
                    borderRadius: 2,
                    display: "flex",
                  }}
                >
                  <EditOutlinedIcon />
                </Box>

                <Box>
                  <Typography fontWeight={800} variant="h6">
                    {t("viewCouponEditTitle")}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {t("viewCouponUpdateDetails")}
                  </Typography>
                </Box>
              </Box>

              <IconButton onClick={handlecloseedit} disabled={editloading}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <Divider />

          <Box component="form" onSubmit={handlesaveedit}>
            <DialogContent sx={{ pt: 3 }}>
              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label={t("viewCouponCode")}
                    name="couponCode"
                    value={editcoupan.couponCode}
                    onChange={handleeditchange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    fullWidth
                    label={t("viewCouponDiscountType")}
                    name="discountType"
                    value={editcoupan.discountType}
                    onChange={handleeditchange}
                    required
                  >
                    <MenuItem value="Percentage">
                      {t("viewCouponPercentage")}
                    </MenuItem>
                    <MenuItem value="Fixed">{t("viewCouponFixed")}</MenuItem>
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label={
                      editcoupan.discountType === "Percentage"
                        ? t("viewCouponDiscountValuePercent")
                        : t("viewCouponDiscountValueRupees")
                    }
                    name="discountValue"
                    value={editcoupan.discountValue}
                    onChange={handleeditchange}
                    slotProps={{
                      htmlInput: { min: 0 },
                    }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label={t("viewCouponMinimumOrderAmount")}
                    name="minOrderAmount"
                    value={editcoupan.minOrderAmount}
                    onChange={handleeditchange}
                    slotProps={{
                      htmlInput: { min: 0 },
                    }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label={t("viewCouponMaximumDiscountAmount")}
                    name="maxDiscount"
                    value={editcoupan.maxDiscount}
                    onChange={handleeditchange}
                    slotProps={{
                      htmlInput: { min: 0 },
                    }}
                    helperText={t("viewCouponMaximumDiscountHint")}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("viewCouponStartDate")}
                    name="startDate"
                    value={editcoupan.startDate}
                    onChange={handleeditchange}
                    slotProps={{
                      inputLabel: { shrink: true },
                    }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label={t("viewCouponExpiryDate")}
                    name="expiryDate"
                    value={editcoupan.expiryDate}
                    onChange={handleeditchange}
                    slotProps={{
                      inputLabel: { shrink: true },
                    }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label={t("viewCouponUsageLimit")}
                    name="usageLimit"
                    value={editcoupan.usageLimit}
                    onChange={handleeditchange}
                    slotProps={{
                      htmlInput: { min: 1 },
                    }}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    select
                    fullWidth
                    label={t("viewCouponStatusLabel")}
                    name="isActive"
                    value={String(editcoupan.isActive)}
                    onChange={(e) =>
                      seteditcoupan((prev) => ({
                        ...prev,
                        isActive: e.target.value === "true",
                      }))
                    }
                  >
                    <MenuItem value="true">
                      {t("viewCouponActive")}
                    </MenuItem>
                    <MenuItem value="false">
                      {t("viewCouponInactive")}
                    </MenuItem>
                  </TextField>
                </Grid>
              </Grid>
            </DialogContent>

            <Divider />

            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button
                variant="outlined"
                onClick={handlecloseedit}
                disabled={editloading}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  fontWeight: 600,
                }}
              >
                {t("cancel")}
              </Button>

              <Button
                type="submit"
                variant="contained"
                startIcon={
                  editloading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <SaveOutlinedIcon />
                  )
                }
                disabled={editloading}
                sx={{
                  bgcolor: "#4f46e5",
                  textTransform: "none",
                  borderRadius: 2,
                  px: 3,
                  fontWeight: 700,
                  "&:hover": { bgcolor: "#4338ca" },
                }}
              >
                {editloading ? t("updating") : t("saveChanges")}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Box>
    </AdminDrawer>
  );
}