
import axios from "axios";
import Swal from "sweetalert2";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let sessionAlertShown = false;
let sessionAlertPromise = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const response = error.response;

    if (
      response?.status === 401 &&
      response?.data?.code === "SESSION_REPLACED"
    ) {
      error.sessionReplaced = true;

      // Multiple API requests par ek hi popup show hoga
      if (!sessionAlertPromise) {
        sessionAlertShown = true;

        sessionAlertPromise = (async () => {
          // Existing SweetAlert close karo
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

          // Login page par ek hi baar redirect
          window.location.replace("/");
        })();
      }

      await sessionAlertPromise;

      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default api;
