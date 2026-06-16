import React from "react";

const getStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: "Weak", color: "#ef4444" };
  if (score <= 2) return { score, label: "Fair", color: "#f59e0b" };
  if (score <= 3) return { score, label: "Good", color: "#3b82f6" };
  if (score <= 4) return { score, label: "Strong", color: "#10b981" };
  return { score, label: "Very Strong", color: "#059669" };
};

const PasswordStrength = ({ password }) => {
  if (!password) return null;
  const { score, label, color } = getStrength(password);

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              backgroundColor: i <= score ? color : "#e2e8f0",
            }}
          />
        ))}
      </div>
      <p className="text-xs font-semibold" style={{ color }}>
        {label}
      </p>
    </div>
  );
};

export default PasswordStrength;
