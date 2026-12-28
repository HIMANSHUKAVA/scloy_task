import React, { useState, useRef } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Avatar from "@mui/material/Avatar";
import Tooltip from "@mui/material/Tooltip";
import Divider from "@mui/material/Divider";
import useMediaQuery from "@mui/material/useMediaQuery";
import Badge from "@mui/material/Badge";
import InputBase from "@mui/material/InputBase";
import { useTheme } from "@mui/material/styles";
import { Link, useNavigate, useLocation } from "react-router-dom";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import PhoneIcon from "@mui/icons-material/Phone";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import PaymentIcon from "@mui/icons-material/Payment";
import api from "../axiosInstance";
import Swal from "sweetalert2";
import axios from "axios";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
const drawerWidth = 260;
const collapsedWidth = 82;

export default function AdminDrawer({ children }) {
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));

  const navigate = useNavigate();
  const location = useLocation();

  const menuButtonRef = useRef(null);

  const username = localStorage.getItem("username") || "Admin";

  const api_url = import.meta.env.VITE_API_URL;

  const menuItems = [
    {
      text: "Dashboard",
      icon: <DashboardRoundedIcon />,
      to: "/admin/home",
    },
    {
      text: "Products",
      icon: <Inventory2RoundedIcon />,
      to: "/admin/view-product",
    },
    {
      text: "Orders",
      icon: <ShoppingBagRoundedIcon />,
      to: "/admin/vieworder",
    },
    {
      text: "Contects",
      icon: <PhoneIcon />,
      to: "/admin/contectsreq",
    },
    {
      text: "Users",
      icon: <PeopleAltIcon />,
      to: "/admin/viewuser",
    },
    {
      text: "Wholesellar",
      icon: <PeopleAltIcon />,
      to: "/admin/viewsellar",
    },
    {
      text: "View Purchase Order",
      icon: <ShoppingCartCheckoutIcon />,
      to: "/admin/viewpurchaseorder",
    },
    {
      text: "user payment list",
      icon: <PaymentIcon />,
      to: "/admin/viewpayment",
    },
    {
      text: "view invoice",
      icon: <PeopleAltIcon />,
      to: "/admin/viewinvoice",
    },
    {
      text: "Business Expenses",
      icon: <PaymentOutlinedIcon />,
      to: "/admin/expense",
    },

    {
      text: "Order Review",
      to: "/admin/viewreview",
      icon: <PeopleAltIcon />,
    },
    {
      text : "Coupans", 
      to : "/admin/viewcoupan",
      icon : <ConfirmationNumberOutlinedIcon/>
    },
    {
      text : "Return request",
      to : "/admin/viewrequestbyadmin",
      icon : <PaymentOutlinedIcon/>
    }
  ];

  // Close mobile drawer and restore focus
  const handleMobileDrawerClose = () => {
    setMobileOpen(false);

    requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  };

  // Logout
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await api.post(`/auth/logout`, {});

        localStorage.removeItem("username");
        localStorage.removeItem("email");
        localStorage.removeItem("userid");
        localStorage.removeItem("userId");

        navigate("/");

        Swal.fire({
          title: "Logged Out",
          text: "You have successfully logged out.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        void 0 /*__CLEAN_LOGS_DISABLED_V1_Y29uc29sZS5lcnJvcigiTG9nb3V0IEVycm9yOiIsIGVycm9yKQ==__*/;

        Swal.fire({
          title: "Logout Failed",
          text: "Unable to logout. Please try again.",
          icon: "error",
        });
      }
    }
  };

  const currentWidth = mobile
    ? drawerWidth
    : expanded
      ? drawerWidth
      : collapsedWidth;

  const sidebarContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#111827",
        color: "#fff",
      }}
    >
      {/* Logo */}

      <Box
        sx={{
          height: 76,
          display: "flex",
          alignItems: "center",
          px: 2.5,
          gap: 1.5,
        }}
      >
        <Avatar
          variant="rounded"
          sx={{
            width: 42,
            height: 42,
            bgcolor: "#4f46e5",
            borderRadius: 2.5,
          }}
        >
          <DashboardRoundedIcon />
        </Avatar>

        {(expanded || mobile) && (
          <Box>
            <Typography fontWeight={800} fontSize={18}>
              Order<span style={{ color: "#818cf8" }}>Flow</span>
            </Typography>

            <Typography fontSize={10} color="#9ca3af">
              ADMINISTRATION
            </Typography>
          </Box>
        )}

        {!mobile && <Box sx={{ flexGrow: 1 }} />}

        {mobile && (
          <IconButton
            onClick={handleMobileDrawerClose}
            sx={{ color: "#fff", ml: "auto" }}
            aria-label="Close navigation drawer"
          >
            <ChevronLeftRoundedIcon />
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: "#293548" }} />

      {/* Navigation */}

      <Box sx={{ px: 1.5, mt: 1 }}>
        {(expanded || mobile) && (
          <Typography
            sx={{
              px: 1.5,
              mb: 1.5,
              color: "#64748b",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 1.5,
            }}
          >
            MAIN MENU
          </Typography>
        )}

        <List disablePadding>
          {menuItems.map((item) => {
            const active = location.pathname === item.to;

            return (
              <ListItem key={item.to} disablePadding sx={{ mb: 0.8 }}>
                <Tooltip
                  title={!expanded && !mobile ? item.text : ""}
                  placement="right"
                >
                  <ListItemButton
                    component={Link}
                    to={item.to}
                    onClick={() => {
                      if (mobile) {
                        handleMobileDrawerClose();
                      }
                    }}
                    sx={{
                      minHeight: 49,
                      borderRadius: 2.5,
                      px: 1.8,
                      color: active ? "#fff" : "#9ca3af",
                      background: active
                        ? "linear-gradient(100deg, #4f46e5, #6366f1)"
                        : "transparent",

                      justifyContent: expanded || mobile ? "initial" : "center",

                      "&:hover": {
                        background: active ? "#4f46e5" : "#1f2937",
                        color: "#fff",
                      },

                      transition: "all 0.2s",
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: "inherit",
                        minWidth: 0,
                        mr: expanded || mobile ? 2 : 0,
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>

                    {(expanded || mobile) && (
                      <ListItemText
                        primary={item.text}
                        slotProps={{
                          primary: {
                            sx: {
                              fontSize: 13,
                              fontWeight: active ? 700 : 500,
                            },
                          },
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box sx={{ flexGrow: 1 }} />

      {/* Logout */}

      <Divider sx={{ borderColor: "#293548" }} />

      <Box sx={{ p: 1.5 }}>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: 2.5,
            color: "#f87171",
            minHeight: 48,
            justifyContent: expanded || mobile ? "initial" : "center",
            px: 1.8,

            "&:hover": {
              background: "#3f1d25",
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 0,
              mr: expanded || mobile ? 2 : 0,
              color: "inherit",
            }}
          >
            <LogoutRoundedIcon />
          </ListItemIcon>

          {(expanded || mobile) && (
            <ListItemText
              primary="Logout"
              slotProps={{
                primary: {
                  sx: {
                    fontSize: 13,
                    fontWeight: 600,
                  },
                },
              }}
            />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {/* Top Navbar */}

      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: mobile ? "100%" : `calc(100% - ${currentWidth}px)`,
          ml: mobile ? 0 : `${currentWidth}px`,
          background: "#ffffff",
          color: "#111827",
          borderBottom: "1px solid #e5e7eb",
          transition: "all 0.25s",
        }}
      >
        <Toolbar sx={{ minHeight: "76px !important", px: 3 }}>
          <IconButton
            ref={menuButtonRef}
            aria-label="Open navigation menu"
            onClick={() => {
              if (mobile) {
                setMobileOpen(true);
              } else {
                setExpanded((prev) => !prev);
              }
            }}
            sx={{ mr: 2, color: "#374151" }}
          >
            <MenuIcon />
          </IconButton>

          <Box sx={{ flexGrow: 1 }}>
            <Typography
              fontWeight={800}
              fontSize={{ xs: 16, sm: 19 }}
              color="#111827"
            >
              Welcome back, {username}
            </Typography>

            <Typography
              fontSize={11}
              color="#9ca3af"
              sx={{ display: { xs: "none", sm: "block" } }}
            >
              Manage your business from one place
            </Typography>
          </Box>

          {/* Search */}

          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              bgcolor: "#f3f4f6",
              px: 1.5,
              py: 0.8,
              borderRadius: 2,
              mr: 2,
              width: 190,
            }}
          >
            <SearchRoundedIcon sx={{ color: "#9ca3af", fontSize: 20 }} />

            <InputBase
              placeholder="Search..."
              sx={{ ml: 1, fontSize: 13, width: "100%" }}
            />
          </Box>

          {/* Notifications */}

          <IconButton
            aria-label="Notifications"
            sx={{ color: "#64748b", mr: 1 }}
            onClick={() => {
              navigate("/admin/notification");
            }}
          >
            <Badge color="error" variant="dot">
              <NotificationsNoneRoundedIcon />
            </Badge>
          </IconButton>

          {/* Admin Profile */}

          <IconButton
            aria-label="Edit admin profile"
            onClick={() => {
              navigate("/admin/edit");
            }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "#4f46e5",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {username.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}

      <Drawer
        variant={mobile ? "temporary" : "permanent"}
        open={mobile ? mobileOpen : true}
        onClose={handleMobileDrawerClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          width: mobile ? drawerWidth : currentWidth,
          flexShrink: 0,

          "& .MuiDrawer-paper": {
            width: mobile ? drawerWidth : currentWidth,
            boxSizing: "border-box",
            border: "none",
            overflowX: "hidden",
            transition: "width 0.25s",
          },
        }}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Content */}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: "100vh",
          background: "#f8fafc",
          transition: "all 0.25s",
        }}
      >
        <Toolbar sx={{ minHeight: "76px !important" }} />

        {children}
      </Box>
    </Box>
  );
}
