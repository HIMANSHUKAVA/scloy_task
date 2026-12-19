
import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../axiosInstance";

export default function ProtectedRoute({ allowedRole }) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    let active = true;

    const VerifyUser = async () => {
      try {
        const res = await api.get("/auth/verify");

        if (active) {
          setIsAuthenticated(true);
          setRole(res.data.data.role);
        }
      } catch (error) {
        if (active) {
          setIsAuthenticated(false);
          setRole(null);
        }

        // SESSION_REPLACED popup axiosInstance interceptor handle karega.
        if (error.response?.data?.code === "SESSION_REPLACED") {
          return;
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    VerifyUser();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (role !== allowedRole) {
    if (role === "Admin") {
      return <Navigate to="/admin/home" replace />;
    }

    if (role === "User") {
      return <Navigate to="/home" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
