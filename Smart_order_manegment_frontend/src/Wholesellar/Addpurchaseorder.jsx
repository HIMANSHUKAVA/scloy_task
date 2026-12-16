import React, { useCallback, useEffect, useState } from "react";
import AdminDrawer from "../Admin/AdminDrawer";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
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
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";

import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PageHeader from "../ReuseComponent/PageHeader";

const sectionStyle = {
  p: { xs: 2, sm: 3, md: 3.5 },
  border: "1px solid #E8ECF3",
  borderRadius: 3,
  bgcolor: "#FFFFFF",
  boxShadow: "0px 3px 15px rgba(15, 23, 42, 0.035)",
  mb: 3,
};

const fieldStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    bgcolor: "#FFFFFF",
    "& fieldset": {
      borderColor: "#E2E8F0",
    },
    "&:hover fieldset": {
      borderColor: "#A5B4FC",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#4F46E5",
    },
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#4F46E5",
  },
};

export default function Addpurchaseorder() {
  const api_url = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  const [sellar, setsellar] = useState([]);
  const [productdetail, setproductdetail] = useState([]);
  const [loading, setLoading] = useState(false);

  const [purchase, setpurchase] = useState({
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

  // Calculate Subtotal and Grand Total
  const calculateTotals = (products, tax) => {
    const subtotal = products.reduce(
      (sum, item) => sum + Number(item.Total || 0),
      0,
    );

    const taxAmount = (subtotal * Number(tax || 0)) / 100;

    return {
      Subtotal: subtotal,
      Grand_Total: subtotal + taxAmount,
    };
  };

  // Fetch Products
  const productdetails = useCallback(async () => {
    try {
      const res = await axios.get(`${api_url}/view/product/admin/viewdeta`, {
        withCredentials: true,
      });

      setproductdetail(res.data.data || []);
    } catch (er) {
      // console.log("Product Error:", er);
    }
  }, [api_url]);

  // Fetch Suppliers
  const sellardetails = useCallback(async () => {
    try {
      const res = await axios.get(`${api_url}/sellar/viewsellar`, {
        withCredentials: true,
      });

      setsellar(res.data.data || []);
    } catch (er) {
      // console.log("Supplier Error:", er);
    }
  }, [api_url]);

  useEffect(() => {
    productdetails();
    sellardetails();
  }, [productdetails, sellardetails]);

  // Selected Supplier
  const sellar_detail = sellar.find(
    (item) => item._id === purchase.Wholesaler_ID,
  );

  // Supplier Change
  const handleSupplier = (e) => {
    setpurchase((prev) => ({
      ...prev,
      Wholesaler_ID: e.target.value,
    }));
  };

  // General Purchase Details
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

  // Quantity and Price Change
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

  // Add Product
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

  // Delete Product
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

  // Currency Format
  const formatPrice = (value) => {
    return Number(value || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  const taxAmount = (Number(purchase.Subtotal) * Number(purchase.Tax)) / 100;

  // Cancel
  const handleCancel = () => {
    navigate(-1);
  };

  // Create Purchase Order
  const handlordercreate = async () => {
    if (!purchase.Wholesaler_ID) {
      Swal.fire("Required", "Please select a supplier.", "warning");
      return;
    }

    if (!purchase.Order_Date || !purchase.Expected_Delivery_Date) {
      Swal.fire(
        "Required",
        "Please select both order and delivery dates.",
        "warning",
      );
      return;
    }

    if (purchase.Expected_Delivery_Date < purchase.Order_Date) {
      Swal.fire(
        "Invalid Date",
        "Expected Delivery Date cannot be earlier than Order Date.",
        "warning",
      );
      return;
    }

    if (
      purchase.Products.length === 0 ||
      purchase.Products.some(
        (item) =>
          !item.Product_ID ||
          Number(item.Quantity) < 1 ||
          Number(item.Purchase_Price) < 0,
      )
    ) {
      Swal.fire(
        "Invalid Products",
        "Please select a product and enter valid quantity and price for every row.",
        "warning",
      );
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `${api_url}/purchase/addpurchaseorder`,
        purchase,
        {
          withCredentials: true,
        },
      );

      await Swal.fire({
        title: "Success!",
        text: res.data.message || "Purchase Order Created Successfully",
        icon: "success",
        confirmButtonColor: "#4F46E5",
      });

      navigate(`/admin/createpaymentorder/${res.data.data._id}`);
    } catch (er) {
      Swal.fire({
        title: "Error!",
        text: er.response?.data?.message || "Something went wrong",
        icon: "error",
        confirmButtonColor: "#4F46E5",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#F6F8FC",
          p: { xs: 2, sm: 2.5, md: 3 },
        }}
      >
        <PageHeader
          title="Add Purchase Order"
          subtitle="Create a new purchase order"
          backPath="/admin/viewpurchaseorder"
          breadcrumbs={[
            { label: "Dashboard", path: "/admin/home" },
            {
              label: "Purchase Order",
              path: "/admin/viewpurchaseorder",
            },
            { label: "Add Purchase Order" },
          ]}
        />
        {/* HEADER */}
        {/* <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            mb: 3,
          }}
        >
          <Box>
            <Stack direction="row" sx={{ alignItems: "center" }} spacing={1.5}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: 2.5,
                  bgcolor: "#EEF2FF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ShoppingCartCheckoutIcon
                  sx={{ color: "#4F46E5", fontSize: 26 }}
                />
              </Box>

              <Box>
                <Typography
                  variant="h5"
                  fontWeight={750}
                  color="#172033"
                  letterSpacing="-0.5px"
                >
                  Create Purchase Order
                </Typography>

                <Typography variant="body2" color="#7B8497" mt={0.3}>
                  Create and manage your purchase orders
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleCancel}
            sx={{
              borderRadius: 2,
              px: 2.5,
              py: 1.1,
              textTransform: "none",
              fontWeight: 650,
              borderColor: "#D9DFEA",
              color: "#475569",
              bgcolor: "#FFFFFF",
              "&:hover": {
                bgcolor: "#F8FAFC",
                borderColor: "#94A3B8",
              },
            }}
          >
            Cancel
          </Button>
        </Stack> */}

        {/* SUPPLIER DETAILS */}
        <Paper elevation={0} sx={sectionStyle}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ mb: 2, alignItems: "center" }}
          >
            <StorefrontOutlinedIcon sx={{ color: "#4F46E5", fontSize: 23 }} />

            <Box>
              <Typography fontWeight={700} fontSize={17} color="#1E293B">
                Supplier Details
              </Typography>
              <Typography variant="caption" color="#94A3B8">
                Select supplier to automatically fetch contact details
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 3, borderColor: "#EEF0F5" }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              },
              gap: 2.5,
            }}
          >
            <FormControl fullWidth sx={fieldStyle}>
              <InputLabel id="supplier-label">Select Supplier</InputLabel>

              <Select
                labelId="supplier-label"
                label="Select Supplier"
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

            <TextField
              fullWidth
              label="Company Name"
              value={sellar_detail?.Company_Name || ""}
              disabled
              sx={fieldStyle}
            />

            <TextField
              fullWidth
              label="Contact Person"
              value={sellar_detail?.Contact_person || ""}
              disabled
              sx={fieldStyle}
            />

            <TextField
              fullWidth
              label="Mobile Number"
              value={sellar_detail?.Mobile_number || ""}
              disabled
              sx={fieldStyle}
            />

            <TextField
              fullWidth
              label="Email Address"
              value={sellar_detail?.Email || ""}
              disabled
              sx={fieldStyle}
            />

            <TextField
              fullWidth
              label="Address"
              value={sellar_detail?.Address || ""}
              disabled
              sx={fieldStyle}
            />
          </Box>
        </Paper>

        {/* ORDER DETAILS */}
        <Paper elevation={0} sx={sectionStyle}>
          <Stack
            direction="row"
            // alignItems="center"
            spacing={1.5}
            sx={{ mb: 2, alignItems: "center" }}
          >
            <ReceiptLongOutlinedIcon sx={{ color: "#4F46E5", fontSize: 23 }} />

            <Box>
              <Typography fontWeight={700} fontSize={17} color="#1E293B">
                Order Details
              </Typography>
              <Typography variant="caption" color="#94A3B8">
                Enter purchase order information and delivery schedule
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 3, borderColor: "#EEF0F5" }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 2.5,
            }}
          >
            <TextField
              fullWidth
              type="date"
              label="Order Date"
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              value={purchase.Order_Date}
              onChange={(e) =>
                handlePurchaseChange("Order_Date", e.target.value)
              }
              sx={fieldStyle}
            />

            <TextField
              fullWidth
              type="date"
              label="Expected Delivery Date"
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              value={purchase.Expected_Delivery_Date}
              onChange={(e) =>
                handlePurchaseChange("Expected_Delivery_Date", e.target.value)
              }
              sx={fieldStyle}
            />

            <Box>
              <TextField
                fullWidth
                label="Order Status"
                value="Draft"
                disabled
                sx={fieldStyle}
              />
              <Chip
                label="Draft Order"
                size="small"
                sx={{
                  mt: 1,
                  bgcolor: "#FFF7E6",
                  color: "#B7791F",
                  fontWeight: 650,
                  borderRadius: 1.5,
                }}
              />
            </Box>
          </Box>
        </Paper>

        {/* PRODUCT ITEMS */}
        <Paper elevation={0} sx={sectionStyle}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 2.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "center" }} spacing={1.5}>
              <Inventory2OutlinedIcon sx={{ color: "#4F46E5", fontSize: 23 }} />

              <Box>
                <Typography fontWeight={700} fontSize={17} color="#1E293B">
                  Product Items
                </Typography>

                <Typography variant="caption" color="#94A3B8">
                  Add products and enter purchase quantities and prices
                </Typography>
              </Box>
            </Stack>

            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={addProduct}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 700,
                px: 2.5,
                py: 1,
                color: "#4F46E5",
                borderColor: "#C7D2FE",
                "&:hover": {
                  bgcolor: "#EEF2FF",
                  borderColor: "#818CF8",
                },
              }}
            >
              Add Product
            </Button>
          </Stack>

          <Divider sx={{ mb: 2.5, borderColor: "#EEF0F5" }} />

          <Box
            sx={{
              overflowX: "auto",
              border: "1px solid #EEF0F5",
              borderRadius: 2,
            }}
          >
            <Table sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: "#F8FAFC",
                    "& th": {
                      color: "#475569",
                      fontWeight: 700,
                      fontSize: 13,
                      py: 2,
                      whiteSpace: "nowrap",
                      borderBottom: "1px solid #E8ECF3",
                    },
                  }}
                >
                  <TableCell sx={{ width: "38%" }}>Product</TableCell>
                  <TableCell sx={{ width: "16%" }}>Quantity</TableCell>
                  <TableCell sx={{ width: "18%" }}>Unit Price (₹)</TableCell>
                  <TableCell sx={{ width: "18%" }}>Total (₹)</TableCell>
                  <TableCell align="center">Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {purchase.Products.map((item, index) => (
                  <TableRow
                    key={index}
                    sx={{
                      "& td": {
                        py: 2,
                        borderBottom: "1px solid #F1F3F7",
                      },
                      "&:hover": {
                        bgcolor: "#FAFBFF",
                      },
                    }}
                  >
                    <TableCell sx={{ minWidth: 220 }}>
                      <FormControl fullWidth sx={fieldStyle}>
                        <InputLabel id={`product-label-${index}`}>
                          Select Product
                        </InputLabel>

                        <Select
                          labelId={`product-label-${index}`}
                          label="Select Product"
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

                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        sx={{ width: 105, ...fieldStyle }}
                        slotProps={{
                          htmlInput: {
                            min: 1,
                          },
                        }}
                        value={item.Quantity}
                        onChange={(e) =>
                          handleProductField(index, "Quantity", e.target.value)
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        size="small"
                        type="number"
                        sx={{ width: 125, ...fieldStyle }}
                        slotProps={{
                          htmlInput: {
                            min: 0,
                          },
                        }}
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

                    <TableCell>
                      <Typography
                        fontWeight={700}
                        color="#1E293B"
                        sx={{ whiteSpace: "nowrap" }}
                      >
                        ₹ {formatPrice(item.Total)}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <IconButton
                        color="error"
                        onClick={() => deleteProduct(index)}
                        sx={{
                          bgcolor: "#FEF2F2",
                          borderRadius: 2,
                          "&:hover": {
                            bgcolor: "#FEE2E2",
                          },
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>

          <Typography
            variant="caption"
            color="#94A3B8"
            mt={1.5}
            display="block"
          >
            Total product rows: {purchase.Products.length}
          </Typography>
        </Paper>

        {/* ORDER SUMMARY */}
        <Paper
          elevation={0}
          sx={{
            ...sectionStyle,
            mb: 3,
            background: "linear-gradient(135deg, #FFFFFF 0%, #F9FAFF 100%)",
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ mb: 2, alignItems: "center" }}
          >
            <ReceiptLongOutlinedIcon sx={{ color: "#4F46E5", fontSize: 23 }} />

            <Box>
              <Typography fontWeight={700} fontSize={17} color="#1E293B">
                Order Summary
              </Typography>
              <Typography variant="caption" color="#94A3B8">
                Review tax and final purchase amount
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ mb: 3, borderColor: "#EEF0F5" }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 1.2fr",
              },
              gap: 4,
              alignItems: "start",
            }}
          >
            <Box>
              <TextField
                fullWidth
                type="number"
                label="Tax / GST (%)"
                value={purchase.Tax}
                slotProps={{
                  htmlInput: {
                    min: 0,
                  },
                }}
                onChange={(e) => handleTaxChange(e.target.value)}
                sx={fieldStyle}
              />

              <Typography
                variant="caption"
                color="#94A3B8"
                mt={1}
                display="block"
              >
                Enter applicable GST percentage
              </Typography>
            </Box>

            <Box
              sx={{
                bgcolor: "#FFFFFF",
                border: "1px solid #E8ECF3",
                borderRadius: 2.5,
                p: 2.5,
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography color="#64748B">Subtotal</Typography>

                  <Typography fontWeight={650} color="#1E293B">
                    ₹ {formatPrice(purchase.Subtotal)}
                  </Typography>
                </Stack>

                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Typography color="#64748B">
                    Tax / GST ({purchase.Tax}%)
                  </Typography>

                  <Typography fontWeight={650} color="#1E293B">
                    ₹ {formatPrice(taxAmount)}
                  </Typography>
                </Stack>

                <Divider />

                <Stack
                  direction="row"
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography fontWeight={750} fontSize={16} color="#1E293B">
                      Grand Total
                    </Typography>

                    <Typography variant="caption" color="#94A3B8">
                      Total payable amount
                    </Typography>
                  </Box>

                  <Typography
                    fontWeight={800}
                    fontSize={{ xs: 20, sm: 24 }}
                    color="#4F46E5"
                  >
                    ₹ {formatPrice(purchase.Grand_Total)}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          </Box>
        </Paper>

        {/* FOOTER ACTIONS */}
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            border: "1px solid #E8ECF3",
            borderRadius: 3,
            bgcolor: "#FFFFFF",
            boxShadow: "0px 3px 15px rgba(15, 23, 42, 0.035)",
          }}
        >
          <Stack
            direction={{ xs: "column-reverse", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
            }}
          >
            <Typography variant="caption" color="#94A3B8">
              Please review all details before creating the order.
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={handleCancel}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.2,
                  textTransform: "none",
                  fontWeight: 700,
                  color: "#475569",
                  borderColor: "#CBD5E1",
                }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                startIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <ShoppingCartCheckoutIcon />
                  )
                }
                disabled={loading}
                onClick={handlordercreate}
                sx={{
                  borderRadius: 2,
                  px: 3,
                  py: 1.2,
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#4F46E5",
                  boxShadow: "0 4px 10px rgba(79, 70, 229, 0.2)",
                  "&:hover": {
                    bgcolor: "#4338CA",
                    boxShadow: "0 5px 14px rgba(79, 70, 229, 0.3)",
                  },
                }}
              >
                {loading ? "Creating..." : "Create Purchase Order"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
