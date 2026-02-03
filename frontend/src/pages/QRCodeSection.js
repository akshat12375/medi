import React, { useEffect, useState } from "react";
import QRCode from "qrcode.react";
import { getApiUrl } from "../config";

const qrApiBase = getApiUrl("/api/patient/qr");
const getQrUrl = (token) => {
  // URL encode the token to ensure it works in the path
  const encodedToken = encodeURIComponent(token);
  return `${window.location.origin}/e/${encodedToken}`;
};

const QRCodeSection = () => {
  const [qr, setQr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ expiry_type: "manual", expiry_date: "", scan_limit: "" });
  const [genLoading, setGenLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  const token = localStorage.getItem("jwt");

  const fetchQR = () => {
    setLoading(true);
    fetch(qrApiBase, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json()).then(data => {
        if (data.exists) setQr(data);
        else setQr(null);
        setLoading(false);
      }).catch(() => { setErr("Could not fetch QR"); setLoading(false); });
  };

  useEffect(() => { fetchQR(); /* eslint-disable-next-line */ }, []);

  const handleGenerate = () => {
    setGenLoading(true); setErr(""); setSuccess("");
    fetch(qrApiBase, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        expiry_type: form.expiry_type,
        expiry_date: form.expiry_date ? new Date(form.expiry_date).toISOString() : undefined,
        scan_limit: form.expiry_type === "scan" ? Number(form.scan_limit) : undefined
      })
    }).then(res => res.json()).then(data => {
      if (data.success) { fetchQR(); setSuccess("New QR created!"); setTimeout(() => setSuccess(""), 3000); setForm({ expiry_type: "manual", expiry_date: "", scan_limit: "" }); }
      else setErr(data.error || "Failed to generate");
      setGenLoading(false);
    }).catch(() => { setErr("Could not create QR"); setGenLoading(false); });
  };

  const handleExpire = () => {
    if (!window.confirm("Expire this QR code? It will no longer be scannable.")) return;
    fetch(qrApiBase + "/expire", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => res.json()).then(() => { fetchQR(); }).catch(() => { });
  };

  const downloadQR = () => {
    const canvas = document.getElementById("mediresq-qr-code");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.download = 'MediResQ-QR.png';
    link.href = url;
    link.click();
  };

  const copyLink = () => {
    if (!qr || !qr.token) return;
    const url = getQrUrl(qr.token);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const shareQR = async () => {
    if (!qr || !qr.token) return;
    const url = getQrUrl(qr.token);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My MediResQ Emergency QR Code',
          text: 'Scan this QR code in case of emergency',
          url: url
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      copyLink();
    }
  };

  return (
    <div className="bg-slate-900/80 rounded-xl p-6 border border-slate-700 text-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-100 tracking-wide">
          Emergency QR Code
        </h3>
        {qr && qr.status === "active" && (
          <button 
            onClick={handleExpire} 
            className="btn-secondary bg-red-500/10 border-red-500/40 text-red-100 hover:bg-red-500/20 text-[11px] px-3 py-1"
          >
            Expire QR
          </button>
        )}
      </div>
      {loading ? (
        <div className="text-brand-200 py-4 text-xs">Loading QR...</div>
      ) : (
        qr && qr.status === "active" ? (
          <div className="bg-slate-950/60 rounded-xl p-6 border border-slate-700">
            <div className="flex flex-col items-center mb-4">
              <div className="bg-white p-4 rounded-xl shadow-lg mb-4">
                <QRCode
                  id="mediresq-qr-code"
                  value={getQrUrl(qr.token)}
                  size={200}
                  bgColor="#FFFFFF"
                  fgColor="#1e3a8a"
                  level="Q"
                  includeMargin
                />
              </div>
              <div className="text-center mb-4">
                <div className="text-xs text-slate-300 mb-2">
                  Share this QR code for emergency access
                </div>
                <div className="flex space-x-2 justify-center">
                  <button 
                    onClick={downloadQR}
                    className="btn-primary bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-[11px]"
                  >
                    📥 Download
                  </button>
                  <button 
                    onClick={copyLink}
                    className="btn-secondary bg-slate-900 border-slate-700 text-[11px]"
                  >
                    {copied ? "✓ Copied!" : "🔗 Copy Link"}
                  </button>
                  <button 
                    onClick={shareQR}
                    className="btn-primary bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/40 text-[11px]"
                  >
                    📤 Share
                  </button>
                </div>
              </div>
              <div className="w-full border-t pt-4 mt-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400">Status:</span>
                    <span className="ml-2 font-semibold text-emerald-200">{qr.status}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Total Scans:</span>
                    <span className="ml-2 font-semibold">{qr.scan_count || 0}</span>
                  </div>
                  {qr.expiry_type && (
                    <>
                      <div>
                        <span className="text-slate-400">Expiry Type:</span>
                        <span className="ml-2 font-semibold">{qr.expiry_type}</span>
                      </div>
                      {qr.expiry_type === "date" && qr.expiry_date && (
                        <div>
                          <span className="text-slate-400">Expires:</span>
                          <span className="ml-2 font-semibold">{new Date(qr.expiry_date).toLocaleString()}</span>
                        </div>
                      )}
                      {qr.expiry_type === "scan" && qr.scan_limit && (
                        <div>
                          <span className="text-slate-400">Remaining:</span>
                          <span className="ml-2 font-semibold">{Math.max(0, qr.scan_limit - (qr.scan_count || 0))} scans</span>
                        </div>
                      )}
                    </>
                  )}
                  <div className="col-span-2">
                    <span className="text-slate-400">Created:</span>
                    <span className="ml-2">{qr.created_at && new Date(qr.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-4 mb-4 text-xs">
            <div className="text-slate-100 font-medium mb-1">No active QR code</div>
            <div className="text-slate-400">
              Generate a QR code below to get started.
            </div>
          </div>
        )
      )}
      <div className="mt-6 bg-slate-950/60 rounded-xl p-4 border border-slate-700 text-xs">
        <h4 className="font-semibold mb-3 text-slate-100">Generate New QR Code</h4>
        <div className="space-y-3">
          <div>
            <label className="field-label">Expiry Type</label>
            <select 
              className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
              value={form.expiry_type} 
              onChange={e => setForm(f => ({ ...f, expiry_type: e.target.value }))}
            >
              <option value="manual">Manual (never auto-expires)</option>
              <option value="date">Expires at specific date</option>
              <option value="scan">Limited number of scans</option>
            </select>
          </div>
          {form.expiry_type === "date" && (
            <div>
              <label className="field-label">Expiry Date &amp; Time</label>
              <input 
                type="datetime-local" 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
                value={form.expiry_date} 
                onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))} 
              />
            </div>
          )}
          {form.expiry_type === "scan" && (
            <div>
              <label className="field-label">Maximum Number of Scans</label>
              <input 
                type="number" 
                min="1" 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
                value={form.scan_limit} 
                onChange={e => setForm(f => ({ ...f, scan_limit: e.target.value }))} 
                placeholder="e.g., 10"
              />
            </div>
          )}
          <button 
            className="btn-primary w-full bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/40 disabled:bg-slate-500 disabled:shadow-none" 
            onClick={handleGenerate} 
            disabled={genLoading}
          >
            {genLoading ? "Generating..." : "Generate New QR Code"}
          </button>
          {success && (
            <div className="text-emerald-200 text-[11px] text-center mt-2">{success}</div>
          )}
          {err && (
            <div className="text-red-200 text-[11px] text-center mt-2">{err}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRCodeSection;
