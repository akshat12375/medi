import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiUrl } from "../config";

const Signup = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: "patient"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const roles = [
    { value: "patient", label: "Patient" },
    { value: "family", label: "Family Member" },
    { value: "doctor", label: "Doctor/Hospital Staff" },
    { value: "ambulance", label: "Ambulance/Responder" },
    { value: "corporate_admin", label: "Corporate Admin" }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(getApiUrl("/api/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: form.role
        })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.requires_approval) {
          // Show success message for pending approval
          alert(`✅ ${data.msg}\n\nYour account will be reviewed by an administrator. You'll be notified once approved.`);
          navigate("/login?pending=true");
        } else {
          navigate("/login?registered=true");
        }
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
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
          <h1 className="text-2xl font-semibold mb-1">Create your MediResQ account</h1>
          <p className="text-xs text-slate-400">
            Choose your role and start managing emergency-ready medical information.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="field-label">Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
              required
            />
          </div>

          <div>
            <label className="field-label">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
              required
            />
          </div>

          <div>
            <label className="field-label">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
              placeholder="+1234567890"
              required
            />
          </div>

          <div>
            <label className="field-label">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
            >
              {roles.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            {(form.role === "doctor" || form.role === "ambulance" || form.role === "corporate_admin") && (
              <p className="text-[11px] text-amber-300 mt-1">
                ⚠️ This role requires admin approval. Your account will be reviewed before access is granted.
              </p>
            )}
          </div>

          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
              required
            />
          </div>

          <div>
            <label className="field-label">Confirm Password</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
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
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-slate-400">
            Already have an account?{" "}
            <a href="/login" className="text-brand-300 hover:text-brand-200 font-medium">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;

