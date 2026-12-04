
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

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
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";

import PaymentsIcon from "@mui/icons-material/Payments";
import SearchIcon from "@mui/icons-material/Search";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import AdminDrawer from "./AdminDrawer";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function ViewSellarPayment() {
  const [wholsellardetail, setwholsellardetail] = useState([]);
  const [selectedWholesaler, setSelectedWholesaler] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setloading] = useState(true);
  const [fetchingOrders, setFetchingOrders] = useState(false);

  const api_url = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  // Fetch Wholesaler Data
  const fetchdata = useCallback(async () => {
    try {
      setloading(true);

      const res = await axios.get(`${api_url}/sellar/viewsellar`, {
        withCredentials: true,
      });

      setwholsellardetail(
        Array.isArray(res.data.data) ? res.data.data : []
      );
    } catch (error) {
      setwholsellardetail([]);

      Swal.fire({
        icon: "error",
        title: "Failed to Load",
        text:
          error.response?.data?.message ||
          "Unable to fetch wholesaler data.",
        confirmButtonColor: "#3730A3",
      });
    } finally {
      setloading(false);
    }
  }, [api_url]);

  useEffect(() => {
    fetchdata();
  }, [fetchdata]);

  // Fetch Pending Orders
  const fetchPendingOrders = async () => {
    if (!selectedWholesaler) {
      return Swal.fire({
        icon: "warning",
        title: "Select Wholesaler",
        text: "Please select a wholesaler first.",
        confirmButtonColor: "#4F46E5",
      });
    }

    try {
      setFetchingOrders(true);

      const res = await axios.get(
        `${api_url}/sellarpayment/admin/fetchdeta/${selectedWholesaler}`,
        {
          withCredentials: true,
        }
      );

      setOrders(
        Array.isArray(res.data.data?.orders)
          ? res.data.data.orders
          : []
      );
    } catch (error) {
      setOrders([]);

      Swal.fire({
        icon: "error",
        title: "Failed to Fetch Orders",
        text:
          error.response?.data?.message ||
          "Unable to fetch pending orders.",
        confirmButtonColor: "#3730A3",
      });
    } finally {
      setFetchingOrders(false);
    }
  };

  // Summary Calculations
  const totalOutstanding = orders.reduce(
    (sum, order) => sum + Number(order.Remaining_Amount || 0),
    0
  );

  const totalAlreadyPaid = orders.reduce(
    (sum, order) => sum + Number(order.Total_Paid || 0),
    0
  );

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          bgcolor: "#F8FAFC",
          minHeight: "100vh",
        }}
      >
        {/* Header */}
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: "center",
            mb: 1,
          }}
        >
          <Box
            sx={{
              bgcolor: "#EEF2FF",
              color: "#4F46E5",
              p: 1.3,
              borderRadius: 2,
              display: "flex",
            }}
          >
            <PaymentsIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700} color="#1E293B">
              Wholesaler Payments
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Manage supplier payments and outstanding purchase orders
            </Typography>
          </Box>
        </Stack>

        {/* Wholesaler Selection */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
          }}
        >
          <Grid container spacing={2} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <FormControl fullWidth size="small" disabled={loading}>
                <InputLabel>Select Wholesaler</InputLabel>

                <Select
                  value={selectedWholesaler}
                  label="Select Wholesaler"
                  onChange={(e) => {
                    setSelectedWholesaler(e.target.value);
                    setOrders([]);
                  }}
                >
                  {wholsellardetail.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.Wholesaler_Name} - {item.Company_Name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={fetchPendingOrders}
                disabled={fetchingOrders || loading}
                startIcon={
                  fetchingOrders ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <SearchIcon />
                  )
                }
                sx={{
                  py: 1.1,
                  bgcolor: "#4F46E5",
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "#3730A3",
                  },
                }}
              >
                {fetchingOrders ? "Fetching..." : "Fetch Pending Orders"}
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mt: 3 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Pending Orders
                    </Typography>

                    <Typography
                      variant="h4"
                      fontWeight={700}
                      sx={{ mt: 1 }}
                    >
                      {orders.length}
                    </Typography>
                  </Box>

                  <ReceiptLongIcon
                    sx={{ fontSize: 35, color: "#4F46E5" }}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Total Outstanding
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight={700}
                      sx={{ mt: 1 }}
                    >
                      {formatCurrency(totalOutstanding)}
                    </Typography>
                  </Box>

                  <AccountBalanceWalletIcon
                    sx={{ fontSize: 35, color: "#D97706" }}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: "1px solid #E2E8F0",
                borderRadius: 3,
              }}
            >
              <CardContent>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between" }}
                >
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Total Already Paid
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight={700}
                      sx={{ mt: 1 }}
                    >
                      {formatCurrency(totalAlreadyPaid)}
                    </Typography>
                  </Box>

                  <PaymentsIcon
                    sx={{ fontSize: 35, color: "#16A34A" }}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Pending Purchase Orders */}
        <Paper
          elevation={0}
          sx={{
            mt: 3,
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 2.5,
              borderBottom: "1px solid #E2E8F0",
            }}
          >
            <Typography fontWeight={700} color="#1E293B">
              Pending Purchase Orders
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Purchase orders with outstanding payment amounts
            </Typography>
          </Box>

          {fetchingOrders ? (
            <Box sx={{ py: 6, textAlign: "center" }}>
              <CircularProgress />

              <Typography sx={{ mt: 2 }} color="text.secondary">
                Fetching purchase orders...
              </Typography>
            </Box>
          ) : orders.length === 0 ? (
            <Box sx={{ py: 7, textAlign: "center" }}>
              <AccountBalanceWalletIcon
                sx={{ fontSize: 45, color: "#94A3B8" }}
              />

              <Typography fontWeight={600} sx={{ mt: 1 }}>
                No Pending Orders
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Select a wholesaler and fetch their pending purchase orders.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 750 }}>
                <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>
                      PO Number
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      Grand Total
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      Total Paid
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      Remaining
                    </TableCell>

                    <TableCell sx={{ fontWeight: 700 }}>
                      Payment Status
                    </TableCell>

                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order._id} hover>
                      <TableCell>
                        <Typography fontWeight={600} color="#334155">
                          {order.PO_Number || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        {formatCurrency(order.Grand_Total)}
                      </TableCell>

                      <TableCell>
                        {formatCurrency(order.Total_Paid)}
                      </TableCell>

                      <TableCell>
                        <Typography fontWeight={700} color="#D97706">
                          {formatCurrency(order.Remaining_Amount)}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={order.Payment_Status || "Unpaid"}
                          size="small"
                          color={
                            order.Payment_Status === "Partially Paid"
                              ? "warning"
                              : "default"
                          }
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>

                      <TableCell align="center">
                        {Number(order.Remaining_Amount || 0) > 0 ? (
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<PaymentsIcon />}
                            onClick={() =>
                              navigate(
                                `/admin/createpaymentorder/${order._id}`
                              )
                            }
                            sx={{
                              textTransform: "none",
                              borderRadius: 2,
                              bgcolor: "#4F46E5",
                              "&:hover": {
                                bgcolor: "#3730A3",
                              },
                            }}
                          >
                            Pay Now
                          </Button>
                        ) : (
                          <Chip
                            label="Paid"
                            color="success"
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
