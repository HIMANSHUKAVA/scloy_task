import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import GlobalLoadingProvider from "../src/Component/GlobalLoadingProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GlobalLoadingProvider>
      <App />
    </GlobalLoadingProvider>
  </StrictMode>,
);
