import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminDrawer from "./AdminDrawer";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import InputAdornment from "@mui/material/InputAdornment";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import Divider from "@mui/material/Divider";
import Swal from "sweetalert2";
export default function Editadmin() {
  const [deta, setdeta] = useState({
    username: "",
    email: "",
    password: "",
    confirmpassword: "",
  });

  useEffect(() => {
    axios
      .get(
        `http://localhost:5600/auth/admin/finduserbyid/${localStorage.getItem("userId")}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      )
      .then((res) => {
        console.log(res);

        setdeta(res.data.deta);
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

  const [confirmpass, setconfirmpass] = useState("");
  const [newpass, setnewpass] = useState("");

  const handlconfirmpass = (e) => {
    setconfirmpass(e.target.value);
  };

  const handlnewpass = (e) => {
    setnewpass(e.target.value);
  };

  const tablefields = [
    {
      id: 1,
      name: "username",
      ids: "username",
      label: "Enter the username",
      type: "text",
      value: deta.username,
      event: handleChange,
    },
    {
      id: 2,
      name: "email",
      ids: "email",
      label: "Enter the email",
      type: "email",
      value: deta.email,
      event: handleChange,
    },
    {
      id: 3,
      name: "password",
      ids: "password",
      label: "Enter the new password",
      type: "password",
      value: newpass,
      event: handlnewpass,
    },
    {
      id: 4,
      name: "confirmpass",
      ids: "confirmpass",
      label: "Enter the confirm password",
      type: "password",
      value: confirmpass,
      event: handlconfirmpass,
    },
  ];
  const [errors, setErrors] = useState({});
  const validate = () => {
    let newErrors = {};

    // Username validation
    if (!deta.username.trim()) {
      newErrors.username = "Username is required";
    } else if (deta.username.trim().length < 3) {
      newErrors.username = "Username must be at least 3 characters";
    }

    // Email validation
    if (!deta.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deta.email)) {
      newErrors.email = "Please enter a valid email";
    }

    // Password validation
    if (newpass) {
      if (newpass.length < 8) {
        newErrors.password = "Password must be at least 8 characters";
      } else if (!/[A-Z]/.test(newpass)) {
        newErrors.password = "At least one uppercase letter required";
      } else if (!/[a-z]/.test(newpass)) {
        newErrors.password = "At least one lowercase letter required";
      } else if (!/[0-9]/.test(newpass)) {
        newErrors.password = "At least one number required";
      }

      // Confirm password
      if (!confirmpass) {
        newErrors.confirmpass = "Confirm password is required";
      } else if (newpass !== confirmpass) {
        newErrors.confirmpass = "Passwords do not match";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const navigate = useNavigate();


  const handlesubmit = async (e) => {
    e.preventDefault();

    if (validate()) {
      const updatedData = {
        username: deta.username,
        email: deta.email,
        password: newpass,
      };

      try {
        const result = await Swal.fire({
          title: "Are you sure?",
          text: "Do you want to update your admin profile?",
          icon: "question",
          showCancelButton: true,
          confirmButtonText: "Yes, Update",
          cancelButtonText: "Cancel",
          confirmButtonColor: "#6254e8",
          cancelButtonColor: "#d33",
        });

        if (result.isConfirmed) {
          await axios.put(
            `http://localhost:5600/auth/admin/updatebyuser/${localStorage.getItem("userId")}`,
            updatedData,
            {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            },
          );

          await Swal.fire({
            title: "Updated!",
            text: "Admin profile updated successfully.",
            icon: "success",
            confirmButtonColor: "#6254e8",
          });

          navigate("/admin/home");
        }
      } catch (er) {
        Swal.fire({
          title: "Update Failed!",
          text: er.response?.data?.message || "Something went wrong.",
          icon: "error",
          confirmButtonColor: "#6254e8",
        });
      }
    }
  };
  return (
    <AdminDrawer>
      <Box
        sx={{
          height: "100%",
          // minHeight: "100vh",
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

        {/* form */}
        <Paper
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "column",
            width: "100%",
            maxWidth: 750,
            mx: "auto",
            p: 4,
            mt: 6,
            borderRadius: 3,
          }}
        >
          <Box
            component="form"
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              width: "100%",
            }}
            onSubmit={handlesubmit}
          >
            {tablefields.map((item) => (
              <TextField
                key={item.id}
                fullWidth
                label={item.label}
                name={item.name}
                id={item.ids}
                type={item.type}
                value={item.value}
                error={Boolean(errors[item.name])}
                helperText={errors[item.name] || ""}
                onChange={item.event}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    backgroundColor: "#f8f9fc",
                    transition: "all 0.3s ease",

                    "& fieldset": {
                      borderColor: "#e0e3eb",
                    },

                    "&:hover fieldset": {
                      borderColor: "#6254e8",
                    },

                    "&.Mui-focused fieldset": {
                      borderColor: "#6254e8",
                      borderWidth: 2,
                    },
                  },

                  "& .MuiInputLabel-root.Mui-focused": {
                    color: "#6254e8",
                  },

                  "& .MuiOutlinedInput-input": {
                    py: 1.8,
                    fontSize: "15px",
                  },
                }}
              />
            ))}

            <Button
              type="submit"
              variant="contained"
              sx={{
                borderRadius: 2,
                p: 2,
                bgcolor: "#6254e8",
                transition: "all 0.3s",

                "&:hover": {
                  bgcolor: "#5142c5",
                },
              }}
            >
              Update
            </Button>
          </Box>
        </Paper>
      </Box>
    </AdminDrawer>
  );
}
