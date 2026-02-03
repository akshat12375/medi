import React, { useState } from "react";

const OtpModal = ({ open, onClose, onSubmit, loading, error }) => {
  const [otp, setOtp] = useState("");
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="card bg-slate-900 border-slate-700 text-slate-100 p-6 text-center min-w-[280px] max-w-sm w-full">
        <h2 className="text-lg font-semibold mb-1">OTP Required</h2>
        <p className="mb-3 text-xs text-slate-400">
          Enter the OTP shared by the patient or authorised family member to unlock full details.
        </p>
        <input
          type="text"
          value={otp}
          maxLength={8}
          onChange={e => setOtp(e.target.value)}
          className="input-field bg-slate-900/80 border-slate-700 text-slate-100 mb-2"
          placeholder="6-digit OTP"
        />
        {error && (
          <div className="text-xs text-red-200 bg-red-500/10 border border-red-500/40 rounded px-2 py-1 mb-1">
            {error}
          </div>
        )}
        <button 
          className="btn-primary mt-1 w-full bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 disabled:bg-slate-500 disabled:shadow-none" 
          onClick={() => onSubmit(otp)}
          disabled={loading || !otp.trim()}
        >
          {loading ? "Verifying..." : "Unlock Data"}
        </button>
        <button
          className="text-[11px] mt-3 text-slate-400 hover:text-slate-100 w-full"
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
export default OtpModal;

