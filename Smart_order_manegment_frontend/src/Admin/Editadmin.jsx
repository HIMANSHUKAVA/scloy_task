
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminDrawer from "./AdminDrawer";
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import InputAdornment from '@mui/material/InputAdornment';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Divider from "@mui/material/Divider";
export default function Editadmin() {

  const [deta, setdeta] = useState({
    username: "",
    email: "",
    password: "",
    confirmpassword: "",
  });

  useEffect(() => {
    axios
      .get(`http://localhost:5600/auth/admin/finduserbyid/${localStorage.getItem("userId")}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((res) => {
        setdeta(res.data.data)
      })
      .catch((er) => {
        console.log(er.message);
      });
  }, []);

  const handleChange = (e) => {
    setdeta({
      ...deta,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <AdminDrawer>
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f7f8fc",
          p: { xs: 2, sm: 3, md: 4 },
        }}
      >
        {/* Header */}
        <Box mb={3}>
          <Typography variant="h5" fontWeight={700} color="#20243a">
            Edit Admin
          </Typography>

          <Typography color="text.secondary" mt={0.5}>
            Update admin account credentials
          </Typography>
        </Box>

        {/* Form */}
        <Paper
          elevation={0}
          sx={{
            maxWidth: 850,
            mx: "auto",
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 3,
            border: "1px solid #e8eaf0",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} mb={3}>
            <PersonOutlineIcon color="primary" />
            <Typography fontSize={18} fontWeight={700}>
              Admin Information
            </Typography>
          </Stack>

          <Divider />

          <Grid container spacing={3} mt={0.5}>
            {/* Username */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={deta.username}
                onChange={handleChange}
                placeholder="Enter username"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Email */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={deta.email}
                onChange={handleChange}
                placeholder="Enter email"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Password */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="New Password"
                name="password"
                type="password"
                value={deta.password}
                onChange={handleChange}
                placeholder="Enter new password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Confirm Password */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Confirm Password"
                name="confirmpassword"
                type="password"
                value={deta.confirmpassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          {/* Buttons */}
          <Stack
            direction={{ xs: "column-reverse", sm: "row" }}
            justifyContent="flex-end"
            spacing={2}
          >
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 3,
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                px: 4,
                bgcolor: "#6254e8",
                "&:hover": {
                  bgcolor: "#5142c5",
                },
              }}
            >
              Update Admin
            </Button>
          </Stack>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
