
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Chip from "@mui/material/Chip";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import TableSortLabel from "@mui/material/TableSortLabel";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import MenuItem from "@mui/material/MenuItem";

import SearchIcon from "@mui/icons-material/Search";
import BusinessIcon from "@mui/icons-material/Business";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

export default function Viewsellar() {
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  const [deta, setdeta] = useState([]);
  const [loading, setloading] = useState(true);
  const [editloading, seteditloading] = useState(false);

  // Pagination
  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  // Search
  const [search, setsearch] = useState("");

  // Sorting
  const [sort, setsort] = useState({
    field: "createdAt",
    direction: "desc",
  });

  // EDIT DIALOG
  const [openedit, setopenedit] = useState(false);
  const [editdata, seteditdata] = useState({
    _id: "",
    Wholesaler_Name: "",
    Company_Name: "",
    Contact_person: "",
    Mobile_number: "",
    Email: "",
    Address: "",
    GST_Number: "",
    status: "Active",
  });

  // GET WHOLESALER DATA
  const fetchdata = useCallback(async () => {
    try {
      setloading(true);

      const res = await axios.get(`${api_url}/sellar/viewsellar`, {
        withCredentials: true,
      });

      setdeta(res.data.data || []);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Failed to Load",
        text:
          error.response?.data?.message || "Unable to fetch wholesaler data.",
        confirmButtonColor: "#3730a3",
      });
    } finally {
      setloading(false);
    }
  }, [api_url]);

  useEffect(() => {
    fetchdata();
  }, [fetchdata]);

  // PAGE CHANGE
  const handlpagechange = (e, newpage) => {
    setpage(newpage);
  };

  // ROWS PER PAGE CHANGE
  const handlperpagechange = (e) => {
    setrowperpage(parseInt(e.target.value, 10));
    setpage(0);
  };

  // SORTING
  const handlsort = (name) => {
    setsort((prev) => ({
      field: name,
      direction:
        prev.field === name && prev.direction === "asc" ? "desc" : "asc",
    }));

    setpage(0);
  };

  // SEARCH + SORT
  const filtereddata = useMemo(() => {
    const value = search.toLowerCase().trim();

    const searchdata = deta.filter((item) => {
      return (
        item.Wholesaler_Name?.toLowerCase().includes(value) ||
        item.Company_Name?.toLowerCase().includes(value) ||
        item.Contact_person?.toLowerCase().includes(value) ||
        item.Mobile_number?.toLowerCase().includes(value) ||
        item.Email?.toLowerCase().includes(value) ||
        item.GST_Number?.toLowerCase().includes(value) ||
        item.status?.toLowerCase().includes(value)
      );
    });

    return [...searchdata].sort((a, b) => {
      const first = a[sort.field] ?? "";
      const second = b[sort.field] ?? "";

      const result = String(first).localeCompare(
        String(second),
        undefined,
        {
          numeric: true,
          sensitivity: "base",
        },
      );

      return sort.direction === "asc" ? result : -result;
    });
  }, [deta, search, sort]);

  // PAGINATED DATA
  const paginateddata = filtereddata.slice(
    page * rowperpage,
    page * rowperpage + rowperpage,
  );

  // SORT HEADER
  const headerCell = (label, field) => (
    <TableCell
      sx={{
        fontWeight: 750,
        color: "#334155",
        whiteSpace: "nowrap",
        backgroundColor: "#f8fafc",
        py: 2,
      }}
    >
      <TableSortLabel
        active={sort.field === field}
        direction={sort.field === field ? sort.direction : "asc"}
        onClick={() => handlsort(field)}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  );

  // OPEN EDIT DIALOG
  const handleedit = (item) => {
    seteditdata({
      _id: item._id,
      Wholesaler_Name: item.Wholesaler_Name || "",
      Company_Name: item.Company_Name || "",
      Contact_person: item.Contact_person || "",
      Mobile_number: item.Mobile_number || "",
      Email: item.Email || "",
      Address: item.Address || "",
      GST_Number: item.GST_Number || "",
      status: item.status || "Active",
    });

    setopenedit(true);
  };

  // EDIT FORM CHANGE
  const handleeditchange = (e) => {
    const { name, value } = e.target;

    seteditdata((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE WHOLESALER
  const handleupdate = async () => {
    if (
      !editdata.Wholesaler_Name.trim() ||
      !editdata.Company_Name.trim() ||
      !editdata.Contact_person.trim() ||
      !editdata.Mobile_number.trim() ||
      !editdata.Email.trim() ||
      !editdata.Address.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#3730a3",
      });
      return;
    }

    if (!/^[6-9]\d{9}$/.test(editdata.Mobile_number)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Mobile Number",
        text: "Enter a valid 10 digit mobile number.",
        confirmButtonColor: "#3730a3",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editdata.Email)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Email",
        text: "Please enter a valid email address.",
        confirmButtonColor: "#3730a3",
      });
      return;
    }

    try {
      seteditloading(true);

      const res = await axios.put(
        `${api_url}/sellar/updatesellar/${editdata._id}`,
        {
          Wholesaler_Name: editdata.Wholesaler_Name,
          Company_Name: editdata.Company_Name,
          Contact_person: editdata.Contact_person,
          Mobile_number: editdata.Mobile_number,
          Email: editdata.Email,
          Address: editdata.Address,
          GST_Number: editdata.GST_Number,
          status: editdata.status,
        },
        {
          withCredentials: true,
        },
      );

      setdeta((prev) =>
        prev.map((item) =>
          item._id === editdata._id ? { ...item, ...editdata } : item,
        ),
      );

      setopenedit(false);

      Swal.fire({
        icon: "success",
        title: "Updated Successfully!",
        text: res.data.message || "Wholesaler details updated.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.response?.data?.message || "Unable to update wholesaler.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      seteditloading(false);
    }
  };

  // DELETE WHOLESALER
  const handledelete = async (id) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "This wholesaler will be deleted permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      const res = await axios.delete(
        `${api_url}/sellar/deletesellar/${id}`,
        {
          withCredentials: true,
        },
      );

      setdeta((prev) => prev.filter((item) => item._id !== id));

      // Agar current page empty ho jaye to previous page par jao
      if (paginateddata.length === 1 && page > 0) {
        setpage((prev) => prev - 1);
      }

      Swal.fire({
        icon: "success",
        title: "Deleted Successfully!",
        text: res.data.message || "Wholesaler deleted successfully.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: error.response?.data?.message || "Unable to delete wholesaler.",
        confirmButtonColor: "#dc2626",
      });
    }
  };

  const editInputStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      backgroundColor: "#fff",
    },
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          backgroundColor: "#f4f6fb",
          px: { xs: 2, md: 4 },
          py: 4,
        }}
      >
        <Box sx={{ maxWidth: 1550, mx: "auto" }}>
          {/* PAGE HEADER */}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 3,
            }}
          >
            <Box sx={{ flexGrow: 1 }}>
              <Typography
                fontSize={{ xs: 25, md: 30 }}
                fontWeight={800}
                color="#172554"
              >
                Wholesaler Management
              </Typography>

              <Typography
                color="#64748b"
                fontSize={14}
                sx={{ mt: 0.5 }}
              >
                View, search and manage all your wholesalers.
              </Typography>
            </Box>

            <Box>
              <Button
                variant="contained"
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.2,
                  fontWeight: 600,
                  fontSize: "14px",
                  textTransform: "none",
                  bgcolor: "#4F46E5",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.25)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    bgcolor: "#4338CA",
                    boxShadow: "0 6px 16px rgba(79, 70, 229, 0.35)",
                    transform: "translateY(-2px)",
                  },
                }}
                onClick={() => navigate("/admin/addwholesaller")}
              >
                + Add Wholesaler
              </Button>
            </Box>
          </Stack>

          {/* STAT CARDS */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(3, 1fr)",
              },
              gap: 2.5,
              mb: 3.5,
              mt: 4,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                border: "1px solid #e2e8f0",
                borderRadius: 3,
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: "center" }}
              >
                <Avatar sx={{ bgcolor: "#eef2ff", color: "#4f46e5" }}>
                  <StorefrontIcon />
                </Avatar>

                <Box>
                  <Typography fontSize={13} color="#64748b">
                    Total Wholesalers
                  </Typography>
                  <Typography fontSize={25} fontWeight={800} color="#172554">
                    {deta.length}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                border: "1px solid #e2e8f0",
                borderRadius: 3,
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: "center" }}
              >
                <Avatar sx={{ bgcolor: "#dcfce7", color: "#16a34a" }}>
                  <BusinessIcon />
                </Avatar>

                <Box>
                  <Typography fontSize={13} color="#64748b">
                    Active Wholesalers
                  </Typography>
                  <Typography fontSize={25} fontWeight={800} color="#172554">
                    {deta.filter((item) => item.status === "Active").length}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                border: "1px solid #e2e8f0",
                borderRadius: 3,
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: "center" }}
              >
                <Avatar sx={{ bgcolor: "#fee2e2", color: "#dc2626" }}>
                  <PersonOutlineIcon />
                </Avatar>

                <Box>
                  <Typography fontSize={13} color="#64748b">
                    Inactive Wholesalers
                  </Typography>
                  <Typography fontSize={25} fontWeight={800} color="#172554">
                    {deta.filter((item) => item.status === "Inactive").length}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>

          {/* MAIN TABLE CARD */}
          <Paper
            elevation={0}
            sx={{
              border: "1px solid #e2e8f0",
              borderRadius: 3,
              overflow: "hidden",
              boxShadow: "0 8px 30px rgba(15,23,42,0.04)",
            }}
          >
            {/* TABLE HEADER */}
            <Box
              sx={{
                px: { xs: 2, md: 3 },
                py: 2.5,
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "stretch", md: "center" },
                justifyContent: "space-between",
                gap: 2.5,
              }}
            >
              <Box>
                <Typography fontSize={19} fontWeight={750} color="#172554">
                  All Wholesalers
                </Typography>

                <Typography
                  fontSize={13}
                  color="#64748b"
                  sx={{ mt: 0.5 }}
                >
                  {filtereddata.length} records found
                </Typography>
              </Box>

              <TextField
                size="small"
                placeholder="Search wholesaler..."
                value={search}
                onChange={(e) => {
                  setsearch(e.target.value);
                  setpage(0);
                }}
                sx={{
                  width: { xs: "100%", md: 330 },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: "#fff",
                  },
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
            </Box>

            <Divider />

            {/* TABLE */}
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 1250 }}>
                <TableHead>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontWeight: 750,
                        color: "#334155",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      #
                    </TableCell>

                    {headerCell("Wholesaler Name", "Wholesaler_Name")}
                    {headerCell("Company", "Company_Name")}
                    {headerCell("Contact Person", "Contact_person")}
                    {headerCell("Mobile", "Mobile_number")}
                    {headerCell("Email", "Email")}
                    {headerCell("GST Number", "GST_Number")}
                    {headerCell("Status", "status")}

                    <TableCell
                      align="center"
                      sx={{
                        fontWeight: 750,
                        color: "#334155",
                        backgroundColor: "#f8fafc",
                        whiteSpace: "nowrap",
                        minWidth: 180,
                      }}
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                        <CircularProgress size={32} />
                        <Typography
                          color="text.secondary"
                          sx={{ mt: 1 }}
                        >
                          Loading wholesalers...
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : paginateddata.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} align="center" sx={{ py: 7 }}>
                        <Avatar
                          sx={{
                            mx: "auto",
                            mb: 1.5,
                            width: 55,
                            height: 55,
                            bgcolor: "#eef2ff",
                            color: "#4f46e5",
                          }}
                        >
                          <SearchIcon />
                        </Avatar>

                        <Typography fontWeight={700} color="#334155">
                          No Wholesalers Found
                        </Typography>

                        <Typography
                          fontSize={13}
                          color="#64748b"
                          sx={{ mt: 0.5 }}
                        >
                          Try changing your search keyword.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginateddata.map((item, index) => (
                      <TableRow
                        key={item._id}
                        hover
                        sx={{
                          "&:hover": {
                            backgroundColor: "#f8faff",
                          },
                          "& td": {
                            py: 2,
                            borderBottom: "1px solid #edf0f5",
                          },
                        }}
                      >
                        <TableCell sx={{ color: "text.secondary" }}>
                          {page * rowperpage + index + 1}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{ alignItems: "center" }}
                          >
                            <Avatar
                              sx={{
                                width: 38,
                                height: 38,
                                bgcolor: "#eef2ff",
                                color: "#4f46e5",
                                fontSize: 14,
                                fontWeight: 700,
                              }}
                            >
                              {item.Wholesaler_Name?.charAt(0)?.toUpperCase()}
                            </Avatar>

                            <Typography fontWeight={650} fontSize={13.5}>
                              {item.Wholesaler_Name}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                          >
                            <BusinessIcon
                              sx={{ fontSize: 17, color: "#94a3b8" }}
                            />
                            <Typography fontSize={13}>
                              {item.Company_Name}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                          >
                            <PersonOutlineIcon
                              sx={{ fontSize: 17, color: "#94a3b8" }}
                            />
                            <Typography fontSize={13}>
                              {item.Contact_person}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                          >
                            <PhoneOutlinedIcon
                              sx={{ fontSize: 16, color: "#94a3b8" }}
                            />
                            <Typography fontSize={13}>
                              {item.Mobile_number}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: "center" }}
                          >
                            <EmailOutlinedIcon
                              sx={{ fontSize: 16, color: "#94a3b8" }}
                            />
                            <Typography fontSize={13}>
                              {item.Email}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Typography fontSize={13} color="#64748b">
                            {item.GST_Number || "—"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={item.status}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              borderRadius: 1.5,
                              bgcolor:
                                item.status === "Active"
                                  ? "#dcfce7"
                                  : "#fee2e2",
                              color:
                                item.status === "Active"
                                  ? "#15803d"
                                  : "#b91c1c",
                            }}
                          />
                        </TableCell>

                        {/* ACTION BUTTONS */}
                        <TableCell align="center">
                          <Stack
                            direction="row"
                            spacing={1.5}
                            sx={{
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<EditOutlinedIcon />}
                              onClick={() => handleedit(item)}
                              sx={{
                                minWidth: 82,
                                px: 1.5,
                                py: 0.7,
                                borderRadius: 1.8,
                                textTransform: "none",
                                fontWeight: 650,
                                color: "#3730a3",
                                borderColor: "#c7d2fe",
                                "&:hover": {
                                  bgcolor: "#eef2ff",
                                  borderColor: "#4f46e5",
                                },
                              }}
                            >
                              Edit
                            </Button>

                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<DeleteOutlineIcon />}
                              onClick={() => handledelete(item._id)}
                              sx={{
                                minWidth: 90,
                                px: 1.5,
                                py: 0.7,
                                borderRadius: 1.8,
                                textTransform: "none",
                                fontWeight: 650,
                                "&:hover": {
                                  bgcolor: "#fef2f2",
                                },
                              }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* PAGINATION */}
            <Box
              sx={{
                borderTop: "1px solid #e2e8f0",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <TablePagination
                component="div"
                count={filtereddata.length}
                page={page}
                onPageChange={handlpagechange}
                rowsPerPage={rowperpage}
                onRowsPerPageChange={handlperpagechange}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* EDIT DIALOG */}
      <Dialog
        open={openedit}
        onClose={() => setopenedit(false)}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              p: 0.5,
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 3,
            py: 2.5,
          }}
        >
          <Box>
            <Typography fontSize={20} fontWeight={800} color="#172554">
              Edit Wholesaler
            </Typography>

            <Typography
              fontSize={13}
              color="#64748b"
              sx={{ mt: 0.4 }}
            >
              Update wholesaler information
            </Typography>
          </Box>

          <Button
            onClick={() => setopenedit(false)}
            sx={{
              minWidth: 35,
              width: 35,
              height: 35,
              borderRadius: 2,
              color: "#64748b",
            }}
          >
            <CloseIcon />
          </Button>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ px: 3, py: 3 }}>
          <Stack spacing={2.2}>
            <TextField
              fullWidth
              required
              label="Wholesaler Name"
              name="Wholesaler_Name"
              value={editdata.Wholesaler_Name}
              onChange={handleeditchange}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              required
              label="Company Name"
              name="Company_Name"
              value={editdata.Company_Name}
              onChange={handleeditchange}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              required
              label="Contact Person"
              name="Contact_person"
              value={editdata.Contact_person}
              onChange={handleeditchange}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              required
              label="Mobile Number"
              name="Mobile_number"
              value={editdata.Mobile_number}
              onChange={handleeditchange}
              slotProps={{
                htmlInput: {
                  maxLength: 10,
                },
              }}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              required
              label="Email"
              name="Email"
              value={editdata.Email}
              onChange={handleeditchange}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              required
              multiline
              rows={2}
              label="Address"
              name="Address"
              value={editdata.Address}
              onChange={handleeditchange}
              sx={editInputStyle}
            />

            <TextField
              fullWidth
              label="GST Number"
              name="GST_Number"
              value={editdata.GST_Number}
              onChange={handleeditchange}
              slotProps={{
                htmlInput: {
                  maxLength: 15,
                },
              }}
              sx={editInputStyle}
            />

            <TextField
              select
              fullWidth
              label="Status"
              name="status"
              value={editdata.status}
              onChange={handleeditchange}
              sx={editInputStyle}
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>

        <Divider />

        <DialogActions
          sx={{
            px: 3,
            py: 2.5,
            gap: 1.5,
          }}
        >
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => setopenedit(false)}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 650,
              px: 2.5,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            onClick={handleupdate}
            disabled={editloading}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              bgcolor: "#3730a3",
              "&:hover": {
                bgcolor: "#312e81",
              },
            }}
          >
            {editloading ? "Updating..." : "Update Wholesaler"}
          </Button>
        </DialogActions>
      </Dialog>
    </AdminDrawer>
  );
}
