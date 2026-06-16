import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, X, ArrowRight } from "lucide-react";

const SuccessModal = ({
  isOpen,
  onClose,
  title = "Registration Successful!",
  message = "Your account has been created. You can now log in to access your dashboard.",
  actionLabel = "Go to Login",
  onAction,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: "rgba(15, 23, 42, 0.7)",
            backdropFilter: "blur(8px)",
          }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors z-10 cursor-pointer"
              style={{ position: "absolute" }}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Green header */}
            <div
              className="px-8 pt-10 pb-8 flex flex-col items-center text-center"
              style={{
                background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: 0.1,
                  type: "spring",
                  stiffness: 400,
                  damping: 15,
                }}
                className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
                style={{
                  background: "linear-gradient(135deg, #10b981, #059669)",
                  boxShadow: "0 8px 32px rgba(16,185,129,0.35)",
                }}
              >
                <CheckCircle
                  className="w-10 h-10 text-white"
                  strokeWidth={2.5}
                />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-2xl font-black text-slate-800 tracking-tight"
              >
                {title}
              </motion.h2>
            </div>

            {/* Body */}
            <div className="px-8 py-6 text-center space-y-5">
              <p className="text-sm text-slate-500 leading-relaxed">
                {message}
              </p>

              <button
                onClick={onAction || onClose}
                className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                  boxShadow: "0 4px 20px rgba(37,99,235,0.3)",
                }}
              >
                {actionLabel} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SuccessModal;
