import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function AuthRedirect() {
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const checkLogin = async () => {
      try {
        // console.log("AuthRedirect component started");
        // console.log("API URL:", api_url);

        const res = await axios.get(`${api_url}/auth/verify`, {
          withCredentials: true,
        });

        // console.log("Login Check Response:", res.data);

        const role = res.data.role || res.data.data?.role;

        // console.log("Detected Role:", role);

        if (role === "Admin") {
          navigate("/admin/home", { replace: true });
        } else if (role === "User") {
          navigate("/home", { replace: true });
        } else {
          navigate("/login", { replace: true });
        }
      } catch (error) {
        // console.log(
//           "Login Check Error:",
//           error.response?.data || error.message,
//         );
        navigate("/login", { replace: true });
      }
    };

    checkLogin();
  }, [navigate, api_url]);

  return <div>Checking login...</div>;
}
