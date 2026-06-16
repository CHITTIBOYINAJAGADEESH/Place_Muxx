import React, { useState } from "react";
import { Shield, Lock, Bell, Eye, EyeOff, Clipboard, Key } from "lucide-react";
import { toast } from "sonner";

const SettingsPage = () => {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  
  const [consent1, setConsent1] = useState(true);
  const [consent2, setConsent2] = useState(true);
  const [consent3, setConsent3] = useState(false);

  const handleSavePassword = (e) => {
    e.preventDefault();
    toast.success("Security credentials updated successfully!");
  };

  const handleToggleConsent = (item, current, set) => {
    set(!current);
    toast.info(`${item} preference updated.`);
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
          Account Settings
        </h1>
        <p className="text-sm text-slate-500">
          Manage your password security, communication alerts, and DPDP consent permissions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Security & Alerts */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Card: Change Password */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-600" />
              Update Password
            </h3>

            <form onSubmit={handleSavePassword} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl outline-none text-xs transition-all text-slate-800"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">New Password</label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 rounded-xl outline-none text-xs transition-all text-slate-800"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 transition-all cursor-pointer"
              >
                Change Password
              </button>
            </form>
          </div>

          {/* Card: Notification Preferences */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-600" />
              Notification Channels
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Email Alerts</h4>
                  <p className="text-[10px] text-slate-450 mt-0.5">Receive job match opportunities and drive invites via email.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">SMS / WhatsApp Notification</h4>
                  <p className="text-[10px] text-slate-450 mt-0.5">Send test proctor credentials and OTPs to registered mobile number.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column - DPDP Privacy & Consent */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Card: DPDP Consent settings */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              DPDP Consent & Privacy
            </h3>

            <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl text-[10px] text-slate-500 leading-relaxed mb-6">
              <p className="font-bold text-slate-700 mb-1">Digital Personal Data Protection Act Compliance</p>
              PlaceMux matches you with recruiters under explicit consent. You have the right to edit, update or withdraw consent permissions below at any time.
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Share profile with verified companies</h4>
                  <p className="text-[9px] text-slate-450 mt-0.5">Companies can search and view your academic achievements and verified CV.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input type="checkbox" checked={consent1} onChange={() => handleToggleConsent("Profile sharing", consent1, setConsent1)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Share assessment scores automatically</h4>
                  <p className="text-[9px] text-slate-450 mt-0.5">Instantly match test scores with qualifying job match thresholds.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input type="checkbox" checked={consent2} onChange={() => handleToggleConsent("Assessment matching", consent2, setConsent2)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Include third-party assessment integrations</h4>
                  <p className="text-[9px] text-slate-450 mt-0.5">Allow external assessment providers to access candidate email hash for key validation.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                  <input type="checkbox" checked={consent3} onChange={() => handleToggleConsent("Third party assessment sharing", consent3, setConsent3)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:height-4 after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
