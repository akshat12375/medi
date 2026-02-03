import React, { useEffect, useState } from "react";
import { getApiUrl } from "../config";

const ScanLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    fetch(getApiUrl("/api/patient/scan_logs"), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setLogs(data.logs);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-brand-200 py-4 text-xs">Loading scan history...</div>;
  if (!logs.length) return (
    <div className="bg-slate-900/80 border border-slate-700 rounded-xl p-6 text-center text-xs text-slate-300">
      <div className="mb-1">No scan history yet</div>
      <div className="text-slate-500">Your QR code scans will appear here</div>
    </div>
  );
  
  return (
    <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-700 text-slate-100 text-xs">
      <h3 className="text-sm font-semibold mb-3">Recent Emergency QR Scans</h3>
      <div className="space-y-3">
        {logs.map((log, i) => (
          <div
            key={i}
            className="bg-slate-950/60 rounded-xl p-4 border border-slate-700 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-[11px] font-semibold text-slate-100">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                  {log.unlocked ? (
                    <span className="pill-badge bg-emerald-500/10 text-emerald-200 border border-emerald-500/40">
                      Full Access
                    </span>
                  ) : (
                    <span className="pill-badge bg-brand-500/10 text-brand-200 border border-brand-500/40">
                      Quick Info
                    </span>
                  )}
                  {log.bypass && (
                    <span className="pill-badge bg-purple-500/10 text-purple-200 border border-purple-500/40">
                      Doctor Bypass
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-300">
                  <div>
                    <span className="font-medium text-slate-400">IP Address:</span>{" "}
                    {log.scanner_ip || "Not available"}
                  </div>
                  <div>
                    <span className="font-medium text-slate-400">Location:</span>{" "}
                    {
                      log.location 
                        ? (typeof log.location === 'object' 
                          ? `${log.location.lat?.toFixed(4) || 'N/A'}, ${log.location.lng?.toFixed(4) || 'N/A'}` 
                          : log.location)
                        : "Not provided"
                    }
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {logs.length >= 20 && (
        <div className="text-center mt-4 text-[11px] text-slate-500">
          Showing most recent 20 scans
        </div>
      )}
    </div>
  );
};

export default ScanLogs;
