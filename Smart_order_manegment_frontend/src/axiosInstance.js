
import axios from "axios";
import Swal from "sweetalert2";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let sessionAlertShown = false;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const response = error.response;

    if (
      response?.status === 401 &&
      response?.data?.code === "SESSION_REPLACED"
    ) {
      error.sessionReplaced = true;

      if (!sessionAlertShown) {
        sessionAlertShown = true;

        // Close any existing component popup
        Swal.close();

        await Swal.fire({
          icon: "warning",
          title: "Session Expired",
          text: response.data.message,
          confirmButtonText: "Login Again",
          allowOutsideClick: false,
          allowEscapeKey: false,
          backdrop: true,
          heightAuto: false,
        });

        window.location.replace("/");
      }

      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
