import React from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { store } from "./store";
import { queryClient } from "./api/queryClient";
import AppRouter from "./routes/AppRouter";

const App = () => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRouter />
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: { fontFamily: "Inter, sans-serif" },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </Provider>
);

export default App;
