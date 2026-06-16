import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useRedux";
import { setConsentAccepted } from "../../store/authSlice";
import { authApi } from "../../api/authApi";
import Button from "../../components/Button/Button";
import { CONSENT_ITEMS } from "../../constants";

const ConsentPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [policyAccepted, setPolicyAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleSubmit = async () => {
    if (!policyAccepted) return;
    setIsSubmitting(true);
    setApiError("");
    try {
      // Send all consent forms (DPDP_PROFILE, DPDP_ASSESSMENT, DPDP_PROCTORING, DPDP_COMMUNICATION)
      await authApi.recordConsent([
        { consent_type: "DPDP_PROFILE", accepted: true },
        { consent_type: "DPDP_ASSESSMENT", accepted: true },
        { consent_type: "DPDP_PROCTORING", accepted: true },
        { consent_type: "DPDP_COMMUNICATION", accepted: true },
      ]);
      dispatch(setConsentAccepted());
      navigate("/dashboard");
    } catch (err) {
      setApiError("Failed to save consent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Centered PlaceMux Logo */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
          PM
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">
          PlaceMux
        </span>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1.5">
          Your Consent Matters
        </h2>
        <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
          PlaceMux collects and uses your data to provide assessments, verify
          your identity, and enhance your placement journey.
        </p>
      </div>

      <div className="w-full flex flex-col gap-6">
        {apiError && (
          <div
            className="p-3.5 text-sm font-medium bg-red-50 text-red-700 border border-red-200 rounded-xl"
            role="alert"
          >
            {apiError}
          </div>
        )}

        {/* Consents List */}
        <div className="flex flex-col gap-3">
          {CONSENT_ITEMS.map((item) => (
            <div
              key={item.type}
              className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition-all cursor-pointer group"
            >
              {/* Icon Holder */}
              <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-lg text-blue-600 flex-shrink-0">
                {item.icon}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 mb-0.5">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 leading-normal truncate">
                  {item.description}
                </p>
              </div>

              {/* Right Arrow */}
              <span
                className="text-slate-300 group-hover:text-slate-500 transition-colors text-sm font-bold pl-2"
                aria-hidden="true"
              >
                &gt;
              </span>
            </div>
          ))}
        </div>

        {/* Agreement Checkbox */}
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            checked={policyAccepted}
            onChange={(e) => setPolicyAccepted(e.target.checked)}
          />

          <span className="text-xs text-slate-500 leading-normal">
            I have read and agree to the{" "}
            <span className="text-blue-600 font-bold hover:underline">
              Data Policy
            </span>{" "}
            and{" "}
            <span className="text-blue-600 font-bold hover:underline">
              Privacy Policy
            </span>
            .
          </span>
        </label>

        {/* CTA Button */}
        <Button
          fullWidth
          size="lg"
          disabled={!policyAccepted}
          loading={isSubmitting}
          onClick={handleSubmit}
          id="consent-submit-btn"
          className="bg-blue-600 hover:bg-blue-700 font-bold py-3 text-white rounded-xl shadow-md shadow-blue-500/10 disabled:bg-slate-200 disabled:text-slate-400"
        >
          I Agree & Continue
        </Button>
      </div>
    </div>
  );
};

export default ConsentPage;
