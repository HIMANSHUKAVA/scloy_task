
import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../axiosInstance";
import Swal from "sweetalert2";

import AdminDrawer from "./AdminDrawer";
import PageHeader from "../ReuseComponent/PageHeader";

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Switch from "@mui/material/Switch";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TableSortLabel from "@mui/material/TableSortLabel";

import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

export default function Users() {
  // STATES
  const [deta, setdeta] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setpage] = useState(0);
  const [rowperpage, setrowperpage] = useState(5);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [editOpen, setEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [editForm, setEditForm] = useState({
    username: "",
    email: "",
    phone: "",
  });

  const [editLoading, setEditLoading] = useState(false);

  // SORTING STATES
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("username");

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const res = await api.get("/auth/admin/getdeta");
      setdeta(res.data.data || []);
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to fetch users",
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // TOTAL COUNTS
  const totalUsers = deta.length;
  const activeUsers = deta.filter((user) => Boolean(user.isActive)).length;
  const disabledUsers = totalUsers - activeUsers;

  // SEARCH AND STATUS FILTER
  const filteredUsers = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return deta.filter((user) => {
      const username = user.username?.toLowerCase() || "";
      const email = user.email?.toLowerCase() || "";
      const phone = user.Phone?.toString() || "";

      const searchMatch =
        username.includes(searchText) ||
        email.includes(searchText) ||
        phone.includes(searchText);

      const statusMatch =
        filterStatus === "All" ||
        (filterStatus === "Active" && Boolean(user.isActive)) ||
        (filterStatus === "Disabled" && !user.isActive);

      return searchMatch && statusMatch;
    });
  }, [deta, search, filterStatus]);

  // SORTING FUNCTION
  const handleSort = (property) => {
    const isAscending = orderBy === property && order === "asc";

    setOrder(isAscending ? "desc" : "asc");
    setOrderBy(property);
  };

  // SORTED USERS
  const sortedUsers = useMemo(() => {
    return [...filteredUsers].sort((a, b) => {
      let valueA;
      let valueB;

      if (orderBy === "isActive") {
        valueA = a.isActive ? 1 : 0;
        valueB = b.isActive ? 1 : 0;
      } else {
        valueA = a[orderBy] || "";
        valueB = b[orderBy] || "";
      }

      if (typeof valueA === "string" && typeof valueB === "string") {
        return order === "asc"
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      }

      return order === "asc" ? valueA - valueB : valueB - valueA;
    });
  }, [filteredUsers, order, orderBy]);

  // PAGINATION
  const handlePageChange = (event, newPage) => {
    setpage(newPage);
  };

  const handleRowsChange = (event) => {
    setrowperpage(parseInt(event.target.value, 10));
    setpage(0);
  };

  // DELETE USER
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete User?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await api.delete(`/auth/admin/deletebyid/${id}`);

      const updated = deta.filter((user) => user._id !== id);
      setdeta(updated);

      const searchText = search.toLowerCase().trim();

      const filteredCount = updated.filter((user) => {
        const username = user.username?.toLowerCase() || "";
        const email = user.email?.toLowerCase() || "";
        const phone = user.Phone?.toString() || "";

        const searchMatch =
          username.includes(searchText) ||
          email.includes(searchText) ||
          phone.includes(searchText);

        const statusMatch =
          filterStatus === "All" ||
          (filterStatus === "Active" && Boolean(user.isActive)) ||
          (filterStatus === "Disabled" && !user.isActive);

        return searchMatch && statusMatch;
      }).length;

      const lastPage = Math.max(
        0,
        Math.ceil(filteredCount / rowperpage) - 1,
      );

      if (page > lastPage) {
        setpage(lastPage);
      }

      Swal.fire({
        title: "Deleted!",
        text: res.data.message,
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire(
        "Error!",
        error.response?.data?.message || "Something went wrong",
        "error",
      );
    }
  };

  // TOGGLE USER STATUS
  const handleToggle = async (id, isActive) => {
    try {
      const res = await api.put(`/auth/admin/toggleroute/${id}`, {
        isActive,
      });

      setdeta((prev) =>
        prev.map((user) =>
          user._id === id
            ? {
                ...user,
                isActive: res.data.isActive,
              }
            : user,
        ),
      );

      Swal.fire({
        title: "Status Updated",
        text: res.data.message,
        icon: "success",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to update status",
        "error",
      );
    }
  };

  // OPEN EDIT DIALOG
  const handleEdit = (user) => {
    setSelectedUser(user);

    setEditForm({
      username: user.username || "",
      email: user.email || "",
      phone: user.Phone?.toString() || "",
    });

    setEditOpen(true);
  };

  // CLOSE EDIT DIALOG
  const handleCloseEdit = () => {
    if (editLoading) return;

    setEditOpen(false);
    setSelectedUser(null);

    setEditForm({
      username: "",
      email: "",
      phone: "",
    });
  };

  // EDIT FORM CHANGE
  const handleEditChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE USER
  const handleUpdateUser = async () => {
    const username = editForm.username.trim();
    const email = editForm.email.trim().toLowerCase();
    const phone = editForm.phone.trim();

    if (!username || !email || !phone) {
      Swal.fire(
        "Validation Error",
        "All fields are required.",
        "warning",
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      Swal.fire(
        "Invalid Email",
        "Please enter a valid email address.",
        "warning",
      );
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      Swal.fire(
        "Invalid Phone Number",
        "Enter a valid 10 digit Indian mobile number.",
        "warning",
      );
      return;
    }

    try {
      setEditLoading(true);

      const res = await api.put(
        `/auth/admin/updatebyuser/${selectedUser._id}`,
        {
          username,
          email,
          phone,
        },
      );

      setdeta((prev) =>
        prev.map((user) =>
          user._id === selectedUser._id
            ? {
                ...user,
                username,
                email,
                Phone: phone,
              }
            : user,
        ),
      );

      setEditOpen(false);
      setSelectedUser(null);

      Swal.fire({
        title: "Updated!",
        text: res.data.message || "User details updated successfully.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      if (error.response?.data?.code === "SESSION_REPLACED") {
        return;
      }

      Swal.fire(
        "Update Failed",
        error.response?.data?.message || "Unable to update user details.",
        "error",
      );
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          minHeight: "100vh",
          boxSizing: "border-box",
          p: {
            xs: 1.5,
            sm: 2.5,
            md: 3,
            lg: 4,
          },
          background: "#f8fafc",
          overflowX: "hidden",
        }}
      >
        <PageHeader
          backPath="/admin/home"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            { label: "view users" },
          ]}
        />

        {/* PAGE HEADER */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            mb: 3,
            justifyContent: "space-between",
            alignItems: { xs: "stretch", sm: "center" },
          }}
        >
          <Box>
            <Typography
              fontSize={{ xs: 23, sm: 27 }}
              fontWeight={800}
              color="#111827"
            >
              User Management
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={fetchUsers}
            disabled={loading}
            sx={{
              width: { xs: "100%", sm: "auto" },
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 700,
              px: 2.5,
              py: 1,
              borderColor: "#dbe1ea",
              color: "#475569",
            }}
          >
            Refresh Data
          </Button>
        </Stack>

        {/* USERS TABLE */}
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            minWidth: 0,
            border: "1px solid #e5e7eb",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          {/* TABLE HEADER */}
          <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{
                justifyContent: "space-between",
                alignItems: { xs: "stretch", md: "center" },
              }}
            >
              <Box>
                <Typography fontSize={18} fontWeight={800} color="#111827">
                  Registered Users
                </Typography>

                <Typography fontSize={12} color="#94a3b8" sx={{ mt: 0.5 }}>
                  Manage and monitor all user accounts
                </Typography>
              </Box>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search name, email or phone..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setpage(0);
                  }}
                  sx={{
                    width: { xs: "100%", sm: 260 },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#fff",
                      fontSize: 13,
                    },
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRoundedIcon sx={{ color: "#94a3b8" }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  select
                  size="small"
                  fullWidth
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setpage(0);
                  }}
                  sx={{
                    width: { xs: "100%", sm: 140 },
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      fontSize: 13,
                    },
                  }}
                >
                  <MenuItem value="All">All Status</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Disabled">Disabled</MenuItem>
                </TextField>
              </Stack>
            </Stack>
          </Box>

          <Divider />

          {/* TABLE DATA */}
          <TableContainer sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 950 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#f8fafc",
                    "& th": {
                      color: "#64748b",
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: 0.5,
                      whiteSpace: "nowrap",
                      py: 2,
                    },
                  }}
                >
                  <TableCell>SR NO.</TableCell>

                  <TableCell>
                    <TableSortLabel
                      active={orderBy === "username"}
                      direction={orderBy === "username" ? order : "asc"}
                      onClick={() => handleSort("username")}
                    >
                      USER DETAILS
                    </TableSortLabel>
                  </TableCell>

                  <TableCell>
                    <TableSortLabel
                      active={orderBy === "email"}
                      direction={orderBy === "email" ? order : "asc"}
                      onClick={() => handleSort("email")}
                    >
                      EMAIL ADDRESS
                    </TableSortLabel>
                  </TableCell>

                  {/* PHONE NUMBER COLUMN */}
                  <TableCell>
                    <TableSortLabel
                      active={orderBy === "Phone"}
                      direction={orderBy === "Phone" ? order : "asc"}
                      onClick={() => handleSort("Phone")}
                    >
                      PHONE NUMBER
                    </TableSortLabel>
                  </TableCell>

                  <TableCell>
                    <TableSortLabel
                      active={orderBy === "isActive"}
                      direction={orderBy === "isActive" ? order : "asc"}
                      onClick={() => handleSort("isActive")}
                    >
                      ACCOUNT STATUS
                    </TableSortLabel>
                  </TableCell>

                  <TableCell align="center">ACTIONS</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <CircularProgress size={30} sx={{ my: 4 }} />
                    </TableCell>
                  </TableRow>
                ) : sortedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <Box sx={{ py: 6 }}>
                        <PeopleAltRoundedIcon
                          sx={{
                            fontSize: 45,
                            color: "#cbd5e1",
                            mb: 1,
                          }}
                        />

                        <Typography fontWeight={700} color="#475569">
                          No Users Found
                        </Typography>

                        <Typography
                          fontSize={12}
                          color="#94a3b8"
                          sx={{ mt: 0.5 }}
                        >
                          Try changing your search or filter.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedUsers
                    .slice(page * rowperpage, page * rowperpage + rowperpage)
                    .map((user, index) => (
                      <TableRow
                        key={user._id}
                        hover
                        sx={{
                          "& td": {
                            py: 2,
                            borderBottom: "1px solid #f1f5f9",
                          },
                        }}
                      >
                        {/* SERIAL NUMBER */}
                        <TableCell>
                          <Typography
                            fontSize={13}
                            fontWeight={700}
                            color="#64748b"
                          >
                            {page * rowperpage + index + 1}
                          </Typography>
                        </TableCell>

                        {/* USER DETAILS */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1.5}
                          >
                            <Avatar
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: "#e0e7ff",
                                color: "#4338ca",
                                fontWeight: 800,
                                fontSize: 15,
                              }}
                            >
                              {user.username?.charAt(0).toUpperCase()}
                            </Avatar>

                            <Box>
                              <Typography
                                fontWeight={700}
                                fontSize={13}
                                color="#1e293b"
                              >
                                {user.username}
                              </Typography>

                              <Typography fontSize={10} color="#94a3b8">
                                Registered User
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        {/* EMAIL */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1}
                          >
                            <EmailRoundedIcon
                              sx={{
                                fontSize: 17,
                                color: "#94a3b8",
                              }}
                            />

                            <Typography
                              fontSize={12}
                              color="#475569"
                              sx={{ whiteSpace: "nowrap" }}
                            >
                              {user.email}
                            </Typography>
                          </Stack>
                        </TableCell>

                        {/* PHONE NUMBER */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1}
                          >
                            <PhoneIphoneRoundedIcon
                              sx={{
                                fontSize: 17,
                                color: "#94a3b8",
                              }}
                            />

                            <Typography
                              fontSize={12}
                              color={user.Phone ? "#475569" : "#94a3b8"}
                              sx={{ whiteSpace: "nowrap" }}
                            >
                              {user.Phone || "Not Provided"}
                            </Typography>
                          </Stack>
                        </TableCell>

                        {/* STATUS */}
                        <TableCell>
                          <Stack
                            direction="row"
                            sx={{ alignItems: "center" }}
                            spacing={1}
                          >
                            <Switch
                              size="small"
                              checked={Boolean(user.isActive)}
                              onChange={(e) =>
                                handleToggle(user._id, e.target.checked)
                              }
                              color="success"
                            />

                            <Chip
                              size="small"
                              label={user.isActive ? "Active" : "Disabled"}
                              sx={{
                                fontWeight: 700,
                                fontSize: 10,
                                bgcolor: user.isActive ? "#dcfce7" : "#fee2e2",
                                color: user.isActive ? "#15803d" : "#dc2626",
                                borderRadius: 1.5,
                              }}
                            />
                          </Stack>
                        </TableCell>

                        {/* ACTIONS */}
                        <TableCell align="center">
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ justifyContent: "center" }}
                          >
                            <Tooltip title="Edit User">
                              <IconButton
                                onClick={() => handleEdit(user)}
                                size="small"
                                sx={{
                                  bgcolor: "#eef2ff",
                                  color: "#4f46e5",
                                  borderRadius: 1.8,
                                  "&:hover": {
                                    bgcolor: "#c7d2fe",
                                  },
                                }}
                              >
                                <EditRoundedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Delete User">
                              <IconButton
                                onClick={() => handleDelete(user._id)}
                                size="small"
                                sx={{
                                  bgcolor: "#fee2e2",
                                  color: "#dc2626",
                                  borderRadius: 1.8,
                                  "&:hover": {
                                    bgcolor: "#fecaca",
                                  },
                                }}
                              >
                                <DeleteRoundedIcon fontSize="small" />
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

          {/* PAGINATION */}
          <Divider />

          <TablePagination
            component="div"
            count={sortedUsers.length}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={rowperpage}
            onRowsPerPageChange={handleRowsChange}
            rowsPerPageOptions={[5, 10, 15, 25]}
            sx={{
              bgcolor: "#fafbfc",
              "& .MuiTablePagination-toolbar": {
                minHeight: 58,
                px: { xs: 1, sm: 2 },
                flexWrap: { xs: "wrap", sm: "nowrap" },
              },
              "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                {
                  fontSize: 12,
                  color: "#64748b",
                },
            }}
          />
        </Paper>

        {/* EDIT USER DIALOG */}
        <Dialog
          open={editOpen}
          onClose={handleCloseEdit}
          fullWidth
          maxWidth="sm"
          slotProps={{
            paper: {
              sx: {
                borderRadius: 3,
                p: 1,
              },
            },
          }}
        >
          <DialogTitle>
            <Typography
              sx={{ fontSize: 21, fontWeight: 800, color: "#111827" }}
            >
              Edit User Details
            </Typography>

            <Typography sx={{ fontSize: 12, color: "#94a3b8", mt: 0.5 }}>
              Update the selected user's information
            </Typography>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 3 }}>
            <Stack spacing={2.5}>
              {/* USERNAME */}
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
                  Username
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  placeholder="Enter username"
                  name="username"
                  value={editForm.username}
                  onChange={handleEditChange}
                />
              </Box>

              {/* EMAIL */}
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
                  Email Address
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  type="email"
                  placeholder="Enter email address"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                />
              </Box>

              {/* PHONE NUMBER */}
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1 }}>
                  Phone Number
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  type="tel"
                  name="phone"
                  placeholder="Enter 10 digit phone number"
                  value={editForm.phone}
                  onChange={handleEditChange}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIphoneRoundedIcon
                            sx={{ color: "#64748b" }}
                          />
                        </InputAdornment>
                      ),
                    },
                    htmlInput: {
                      maxLength: 10,
                      inputMode: "numeric",
                    },
                  }}
                  helperText="Enter 10 digit Indian mobile number"
                />
              </Box>
            </Stack>
          </DialogContent>

          <Divider />

          <DialogActions sx={{ p: 2.5 }}>
            <Button
              onClick={handleCloseEdit}
              disabled={editLoading}
              variant="outlined"
              sx={{
                textTransform: "none",
                borderRadius: 2,
                fontWeight: 700,
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleUpdateUser}
              variant="contained"
              disabled={editLoading}
              startIcon={
                editLoading ? (
                  <CircularProgress size={17} color="inherit" />
                ) : null
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                fontWeight: 700,
                bgcolor: "#4f46e5",
                "&:hover": {
                  bgcolor: "#4338ca",
                },
              }}
            >
              {editLoading ? "Updating..." : "Save Changes"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* FOOTER */}
        <Box sx={{ textAlign: "center", mt: 3, pb: 2 }}>
          <Typography fontSize={11} color="#94a3b8">
            OrderFlow Admin Panel • User Management
          </Typography>
        </Box>
      </Box>
    </AdminDrawer>
  );
}
