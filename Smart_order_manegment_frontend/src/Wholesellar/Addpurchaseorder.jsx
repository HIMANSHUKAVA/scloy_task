import React, { useEffect, useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import Select from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";

import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function Addpurchaseorder() {
  const [sellar, setsellar] = useState([]);
  const [productdetail, setproductdetail] = useState([]);

  const [purchase, setpurchase] = useState({
    PO_Number: "",
    Wholesaler_ID: "",

    Products: [
      {
        Product_ID: "",
        Product_Name: "",
        Quantity: 1,
        Purchase_Price: 0,
        Total: 0,
        Received_Quantity: 0,
      },
    ],

    Subtotal: 0,
    Tax: 18,
    Grand_Total: 0,

    Order_Date: "",
    Expected_Delivery_Date: "",

    Status: "Draft",
    Status_History: [],
  });

  const token = localStorage.getItem("token");

  // Calculate Subtotal and Grand Total
  const calculateTotals = (products, tax) => {
    const subtotal = products.reduce(
      (sum, item) => sum + Number(item.Total || 0),
      0,
    );

    const taxAmount = (subtotal * Number(tax || 0)) / 100;

    const grandTotal = subtotal + taxAmount;

    return {
      Subtotal: subtotal,
      Grand_Total: grandTotal,
    };
  };

  // Fetch Product Details
  async function productdetails() {
    try {
      const res = await axios.get(
        "http://localhost:5600/view/product/admin/viewdeta",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setproductdetail(res.data.data || []);
    } catch (er) {
      console.log("Product Error:", er);
    }
  }

  // Fetch Supplier Details
  async function sellardetails() {
    try {
      const res = await axios.get("http://localhost:5600/sellar/viewsellar", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setsellar(res.data.data || []);
    } catch (er) {
      console.log("Supplier Error:", er);
    }
  }

  useEffect(() => {
    productdetails();
    sellardetails();
  }, [token]);

  // Find Selected Supplier
  const sellar_detail = sellar.find(
    (item) => item._id === purchase.Wholesaler_ID,
  );

  // Supplier Selection
  const handleSupplier = (e) => {
    setpurchase((prev) => ({
      ...prev,
      Wholesaler_ID: e.target.value,
    }));
  };

  // Purchase Order Details Change
  const handlePurchaseChange = (field, value) => {
    setpurchase((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Product Selection
  const handleProductChange = (index, productId) => {
    const product = productdetail.find((item) => item._id === productId);

    setpurchase((prev) => {
      const updatedProducts = [...prev.Products];

      // NOTE: product.price ko apne actual Product Model ke
      // purchase price field ke naam se replace karna.
      const purchasePrice = Number(product?.price || 0);

      const quantity = Number(updatedProducts[index].Quantity || 0);

      updatedProducts[index] = {
        ...updatedProducts[index],
        Product_ID: productId,
        Product_Name: product?.productName || "",
        Purchase_Price: purchasePrice,
        Total: quantity * purchasePrice,
      };

      return {
        ...prev,
        Products: updatedProducts,
        ...calculateTotals(updatedProducts, prev.Tax),
      };
    });
  };

  // Quantity and Purchase Price Change
  const handleProductField = (index, field, value) => {
    setpurchase((prev) => {
      const updatedProducts = [...prev.Products];

      updatedProducts[index] = {
        ...updatedProducts[index],
        [field]: Number(value),
      };

      const quantity = Number(updatedProducts[index].Quantity || 0);

      const price = Number(updatedProducts[index].Purchase_Price || 0);

      updatedProducts[index].Total = quantity * price;

      return {
        ...prev,
        Products: updatedProducts,
        ...calculateTotals(updatedProducts, prev.Tax),
      };
    });
  };

  // Add New Product Row
  const addProduct = () => {
    setpurchase((prev) => ({
      ...prev,
      Products: [
        ...prev.Products,
        {
          Product_ID: "",
          Product_Name: "",
          Quantity: 1,
          Purchase_Price: 0,
          Total: 0,
          Received_Quantity: 0,
        },
      ],
    }));
  };

  // Delete Product Row
  const deleteProduct = (index) => {
    setpurchase((prev) => {
      const updatedProducts = prev.Products.filter((_, i) => i !== index);

      return {
        ...prev,
        Products: updatedProducts,
        ...calculateTotals(updatedProducts, prev.Tax),
      };
    });
  };

  // Tax Change
  const handleTaxChange = (value) => {
    setpurchase((prev) => ({
      ...prev,
      Tax: Number(value),
      ...calculateTotals(prev.Products, value),
    }));
  };

  // Tax Amount
  const taxAmount = (Number(purchase.Subtotal) * Number(purchase.Tax)) / 100;

  console.log("Purchase Data:", purchase);
  const navigate = useNavigate();

  const handlordercreate = () => {
    axios
      .post(`http://localhost:5600/purchase/addpurchaseorder`, purchase, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        Swal.fire({
          title: "Success!",
          text: res.data.message || "Purchase Order Created Successfully",
          icon: "success",
          confirmButtonText: "OK",
        });

        navigate("/admin/home");
      })
      .catch((er) => {
        Swal.fire({
          title: "Error!",
          text: er.response?.data?.message || "Something went wrong",
          icon: "error",
          confirmButtonText: "OK",
        });
      });
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          bgcolor: "#F8FAFC",
          minHeight: "100vh",
        }}
      >
        {/* Header */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={3}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <ShoppingCartCheckoutIcon
                sx={{ color: "#4F46E5", fontSize: 30 }}
              />

              <Typography variant="h5" fontWeight={700} color="#1E293B">
                Create Purchase Order
              </Typography>
            </Stack>

            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Create and manage your purchase orders
            </Typography>
          </Box>

          <Button
            variant="outlined"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              px: 3,
              fontWeight: 600,
              borderColor: "#CBD5E1",
              color: "#475569",
            }}
          >
            Cancel
          </Button>
        </Stack>

        {/* Supplier Details */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            mb: 3,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} mb={2.5}>
            <Inventory2OutlinedIcon sx={{ color: "#4F46E5" }} />

            <Typography fontWeight={700} fontSize={17}>
              Supplier Details
            </Typography>
          </Stack>

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel id="supplier-label">Select the Supplier</InputLabel>

                <Select
                  labelId="supplier-label"
                  label="Select the Supplier"
                  value={purchase.Wholesaler_ID}
                  onChange={handleSupplier}
                >
                  {sellar.map((item) => (
                    <MenuItem key={item._id} value={item._id}>
                      {item.Wholesaler_Name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Company Name"
                value={sellar_detail?.Company_Name || ""}
                disabled
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Contact Person"
                value={sellar_detail?.Contact_person || ""}
                disabled
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mobile Number"
                value={sellar_detail?.Mobile_number || ""}
                disabled
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                value={sellar_detail?.Email || ""}
                disabled
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                value={sellar_detail?.Address || ""}
                disabled
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Order Details */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            mb: 3,
          }}
        >
          <Typography fontWeight={700} fontSize={17} mb={2.5}>
            Order Details
          </Typography>

          <Divider sx={{ mb: 3 }} />

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Purchase Order Number"
                placeholder="PO-0001"
                value={purchase.PO_Number}
                onChange={(e) =>
                  handlePurchaseChange("PO_Number", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Order Date"
                InputLabelProps={{ shrink: true }}
                value={purchase.Order_Date}
                onChange={(e) =>
                  handlePurchaseChange("Order_Date", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="date"
                label="Expected Delivery Date"
                InputLabelProps={{ shrink: true }}
                value={purchase.Expected_Delivery_Date}
                onChange={(e) =>
                  handlePurchaseChange("Expected_Delivery_Date", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={12} md={6}>
              {/* <TextField
                fullWidth
                select
                label="Order Status"
                value={purchase.Status}
                onChange={(e) => handlePurchaseChange("Status", e.target.value)}
              >
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Ordered">Ordered</MenuItem>
                <MenuItem value="Partially Received">
                  Partially Received
                </MenuItem>
                <MenuItem value="Received">Received</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField> */}

              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Order Status"
                  value="Draft"
                  disabled
                />
              </Grid>
            </Grid>
          </Grid>
        </Paper>

        {/* Product Items */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            mb: 3,
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            mb={2.5}
          >
            <Box>
              <Typography fontWeight={700} fontSize={17}>
                Product Items
              </Typography>

              <Typography variant="body2" color="text.secondary">
                Add products to this purchase order
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={addProduct}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                color: "#4F46E5",
                borderColor: "#4F46E5",
              }}
            >
              Add Product
            </Button>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{ overflowX: "auto" }}>
            <Table sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>

                  <TableCell sx={{ fontWeight: 700 }}>Quantity</TableCell>

                  <TableCell sx={{ fontWeight: 700 }}>Unit Price (₹)</TableCell>

                  <TableCell sx={{ fontWeight: 700 }}>Total (₹)</TableCell>

                  <TableCell align="center" sx={{ fontWeight: 700 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {purchase.Products.map((item, index) => (
                  <TableRow key={index}>
                    {/* Product Select */}
                    <TableCell sx={{ minWidth: 200 }}>
                      <FormControl fullWidth>
                        <InputLabel id={`product-label-${index}`}>
                          Select the Product
                        </InputLabel>

                        <Select
                          labelId={`product-label-${index}`}
                          label="Select the Product"
                          value={item.Product_ID}
                          onChange={(e) =>
                            handleProductChange(index, e.target.value)
                          }
                        >
                          {productdetail.map((product) => (
                            <MenuItem key={product._id} value={product._id}>
                              {product.productName}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </TableCell>

                    {/* Quantity */}
                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        sx={{ width: 110 }}
                        inputProps={{ min: 1 }}
                        value={item.Quantity}
                        onChange={(e) =>
                          handleProductField(index, "Quantity", e.target.value)
                        }
                      />
                    </TableCell>

                    {/* Purchase Price */}
                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        sx={{ width: 130 }}
                        inputProps={{ min: 0 }}
                        value={item.Purchase_Price}
                        onChange={(e) =>
                          handleProductField(
                            index,
                            "Purchase_Price",
                            e.target.value,
                          )
                        }
                      />
                    </TableCell>

                    {/* Total */}
                    <TableCell>
                      <Typography fontWeight={600}>
                        ₹ {Number(item.Total).toLocaleString("en-IN")}
                      </Typography>
                    </TableCell>

                    {/* Delete */}
                    <TableCell align="center">
                      <IconButton
                        color="error"
                        onClick={() => deleteProduct(index)}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>

        {/* Order Summary */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            border: "1px solid #E2E8F0",
            borderRadius: 3,
            mb: 3,
          }}
        >
          <Typography fontWeight={700} fontSize={17} mb={2.5}>
            Order Summary
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <TextField
                fullWidth
                type="number"
                label="Tax / GST (%)"
                value={purchase.Tax}
                onChange={(e) => handleTaxChange(e.target.value)}
              />
            </Grid>

            <Grid item xs={12} md={5}>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Subtotal</Typography>

                  <Typography fontWeight={600}>
                    ₹ {purchase.Subtotal.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">
                    Tax / GST ({purchase.Tax}%)
                  </Typography>

                  <Typography fontWeight={600}>
                    ₹ {taxAmount.toLocaleString("en-IN")}
                  </Typography>
                </Stack>

                <Divider />

                <Stack direction="row" justifyContent="space-between">
                  <Typography fontWeight={700} fontSize={17}>
                    Grand Total
                  </Typography>

                  <Typography fontWeight={700} fontSize={20} color="#4F46E5">
                    ₹ {purchase.Grand_Total.toLocaleString("en-IN")}
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        {/* Footer Buttons */}
        <Stack
          direction="row"
          justifyContent="flex-end"
          spacing={2}
          flexWrap="wrap"
          useFlexGap
        >
          <Button
            variant="outlined"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.2,
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={<ShoppingCartCheckoutIcon />}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1.2,
              textTransform: "none",
              fontWeight: 600,
              bgcolor: "#4F46E5",
              "&:hover": {
                bgcolor: "#4338CA",
              },
            }}
            onClick={handlordercreate}
          >
            Create Purchase Order
          </Button>
        </Stack>
      </Box>
    </AdminDrawer>
  );
}
