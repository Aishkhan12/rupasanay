"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastProvider() {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        newestOnTop
        pauseOnFocusLoss={false}
        pauseOnHover
        closeOnClick
        hideProgressBar={false}
        theme="colored"
        limit={3}
      />
      <style jsx global>{`
        /* Compact padding across all screens */
        .Toastify__toast-container {
          padding: 0;
          width: calc(100% - 24px) !important;
          left: 12px !important;
          right: 12px !important;
          top: 12px !important;
        }

        /* Full-width style with safe gutters on all breakpoints */
        .Toastify__toast {
          width: auto;
          margin: 8px auto !important;
          border-radius: 10px;
          min-height: 48px;
          font-size: 0.95rem;
        }

        .Toastify__toast-body {
          font-size: 0.95rem;
        }
      `}</style>
    </>
  );
}
