import React from "react";

const AuthSplitLayout = ({
  illustrationSrc,
  title,
  subtitle,
  theme = "blue",
  children,
}) => {
  const isPurple = theme === "purple";
  return (
    <div
      className={`min-h-screen flex items-center justify-center p-4 md:p-6 lg:p-12 font-sans transition-colors duration-300 ${
        isPurple
          ? "bg-gradient-to-br from-purple-50 via-slate-50 to-purple-50/30"
          : "bg-gradient-to-br from-blue-50 via-slate-50 to-blue-50/30"
      }`}
    >
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px] lg:min-h-[720px]">
        {/* Left Side: Branding and Illustration */}
        <div
          className={`hidden lg:flex lg:col-span-5 flex-col justify-between p-12 relative overflow-hidden ${
            isPurple
              ? "bg-gradient-to-br from-purple-50/70 to-purple-100/40"
              : "bg-gradient-to-br from-blue-50/70 to-blue-100/40"
          }`}
        >
          {/* Top Logo */}
          <div className="flex items-center gap-2.5 z-10">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-extrabold text-base shadow-md ${
                isPurple
                  ? "bg-purple-600 shadow-purple-500/20"
                  : "bg-blue-600 shadow-blue-500/20"
              }`}
            >
              PM
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tight">
              PlaceMux
            </span>
          </div>

          {/* Heading */}
          <div className="my-auto z-10 max-w-sm">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-[1.25] mb-4">
              {title.split(" ").map((word, idx) => {
                const isHighlight = isPurple
                  ? word.toLowerCase().includes("college") ||
                    word.toLowerCase().includes("opportunity")
                  : word.toLowerCase().includes("journey") ||
                    word.toLowerCase().includes("placemux") ||
                    word.toLowerCase().includes("talent") ||
                    word.toLowerCase().includes("companies");
                return (
                  <span key={idx}>
                    <span
                      className={
                        isHighlight
                          ? isPurple
                            ? "text-purple-600"
                            : "text-blue-600"
                          : ""
                      }
                    >
                      {word}
                    </span>{" "}
                  </span>
                );
              })}
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed">{subtitle}</p>
          </div>

          {/* Illustration image */}
          <div className="relative mt-auto w-full max-w-[340px] mx-auto z-10 animate-fade-in">
            <img
              src={illustrationSrc}
              alt="Illustration"
              className="w-full h-auto object-contain drop-shadow-md rounded-2xl"
            />
          </div>

          {/* Background Decorative Blobs */}
          <div
            className={`absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-30 ${
              isPurple ? "bg-purple-300" : "bg-blue-300"
            }`}
          />
          <div className="absolute -top-12 -right-12 w-64 h-64 bg-slate-200/50 rounded-full blur-3xl" />
        </div>

        {/* Right Side: Auth Card Container */}
        <div className="lg:col-span-7 flex flex-col justify-center p-6 sm:p-10 md:p-12 lg:p-16 max-h-screen overflow-y-auto">
          {/* Mobile view Logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md ${
                isPurple ? "bg-purple-600" : "bg-blue-600"
              }`}
            >
              PM
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">
              PlaceMux
            </span>
          </div>

          <div className="w-full max-w-[480px] mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default AuthSplitLayout;
