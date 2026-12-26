import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import api from "../axiosInstance";
import Loading from "../Component/Loading";

const LoadingContext = createContext();

export function useGlobalLoading() {
  return useContext(LoadingContext);
}

export default function GlobalLoadingProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const activeRequests = useRef(0);

  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        if (config.skipGlobalLoader) {
          return config;
        }

        config.__globalLoaderTracked = true;

        activeRequests.current += 1;
        setLoading(true);

        return config;
      },
      (error) => Promise.reject(error)
    );

    const finishRequest = (config) => {
      if (config?.__globalLoaderTracked) {
        config.__globalLoaderTracked = false;

        activeRequests.current = Math.max(
          0,
          activeRequests.current - 1
        );

        setLoading(activeRequests.current > 0);
      }
    };

    const responseInterceptor = api.interceptors.response.use(
      (response) => {
        finishRequest(response.config);
        return response;
      },
      (error) => {
        finishRequest(error.config);
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  return (
    <LoadingContext.Provider value={{ loading }}>
      {children}

      {loading && <Loading />}
    </LoadingContext.Provider>
  );
}