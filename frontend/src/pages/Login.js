import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getApiUrl } from "../config";

const Login = () => {
  const [method, setMethod] = useState("password"); // "password" or "otp"
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('pending') === 'true') {
      setInfo("Your account is pending admin approval. You'll be notified once approved.");
    } else if (searchParams.get('registered') === 'true') {
      setInfo("Registration successful! Please log in.");
    }
  }, [searchParams]);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch(getApiUrl("/api/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier, password })
      });
      const data = await res.json();
      if (res.ok && data.access_token) {
        localStorage.setItem("jwt", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);
        navigate("/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  const handleSendOTP = async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch(getApiUrl("/api/otp/send"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier || undefined, phone: identifier || undefined })
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
      } else {
        setError(data.error || "Could not send OTP");
      }
    } catch (err) {
      setError("Network error");
    }
    setLoading(false);
  };

  const handleOTPLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch(getApiUrl("/api/otp/verify"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier || undefined, phone: identifier || undefined, otp })
      });
      const data = await res.json();
      if (res.ok && data.access_token) {
        localStorage.setItem("jwt", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);
        navigate("/dashboard");
      } else {
        setError(data.error || "Invalid OTP");
      }
    } catch (err) {
      setError("Network error");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full card bg-slate-900 border-slate-800 text-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="h-9 w-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-md shadow-brand-500/40">
              <span className="text-white text-lg font-bold">M</span>
            </div>
            <div className="flex flex-col items-start">
              <span className="text-white text-xl font-semibold leading-none">MediResQ</span>
              <span className="text-[10px] text-slate-400 tracking-wide uppercase">
                Emergency QR Platform
              </span>
            </div>
          </div>
          <h1 className="text-2xl font-semibold mb-1">Sign in to your account</h1>
          <p className="text-xs text-slate-400">
            Access patient, family, doctor, ambulance, or admin dashboards.
          </p>
        </div>

        {info && (
          <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100 text-left">
            {info}
          </div>
        )}

        <div className="flex space-x-2 mb-6 border-b border-slate-800">
          <button
            onClick={() => { setMethod("password"); setOtpSent(false); setError(""); }}
            className={`flex-1 py-2 text-sm font-medium ${
              method === "password"
                ? "border-b-2 border-brand-400 text-brand-200"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            Password
          </button>
          <button
            onClick={() => { setMethod("otp"); setOtpSent(false); setError(""); }}
            className={`flex-1 py-2 text-sm font-medium ${
              method === "otp"
                ? "border-b-2 border-brand-400 text-brand-200"
                : "text-slate-400 hover:text-slate-100"
            }`}
          >
            OTP Login
          </button>
        </div>

        {method === "password" ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="field-label">Email or Phone</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                placeholder="email@example.com or +1234567890"
                required
              />
            </div>
            <div>
              <label className="field-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                required
              />
            </div>
            {error && (
              <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-100">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 disabled:bg-slate-500 disabled:shadow-none"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOTPLogin} className="space-y-4">
            <div>
              <label className="field-label">Email or Phone</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                placeholder="email@example.com or +1234567890"
                required
                disabled={otpSent}
              />
            </div>
            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOTP}
                disabled={loading || !identifier}
                className="btn-primary w-full bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 disabled:bg-slate-500 disabled:shadow-none"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            ) : (
              <>
                <div>
                  <label className="field-label">Enter OTP</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                    placeholder="6-digit code"
                    maxLength={6}
                    required
                  />
                </div>
                {error && (
                  <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-100">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 disabled:bg-slate-500 disabled:shadow-none"
                >
                  {loading ? "Verifying..." : "Verify & Sign In"}
                </button>
                <button
                  type="button"
                  onClick={() => { setOtpSent(false); setOtp(""); }}
                  className="w-full text-xs text-slate-400 hover:text-slate-100 mt-2"
                >
                  Resend OTP
                </button>
              </>
            )}
          </form>
        )}

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-400">
            Don't have an account?{" "}
            <a href="/signup" className="text-brand-300 hover:text-brand-200 font-medium">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

