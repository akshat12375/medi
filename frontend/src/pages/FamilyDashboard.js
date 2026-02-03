import React, { useEffect, useState } from "react";
import { getApiUrl } from "../config";

const FamilyDashboard = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [emergencies, setEmergencies] = useState({ scan_logs: [], emergency_events: [] });
  const [loading, setLoading] = useState(true);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkForm, setLinkForm] = useState({ identifier: "", relation: "" });
  const [error, setError] = useState("");

  const token = localStorage.getItem("jwt");

  useEffect(() => {
    if (!token) {
      setError("Not logged in");
      setLoading(false);
      return;
    }
    fetch(getApiUrl("/api/family/patients"), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPatients(data.patients);
        } else {
          setError(data.error || "Could not load patients");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error");
        setLoading(false);
      });
  }, [token]);

  const loadEmergencies = (patientId) => {
    fetch(getApiUrl(`/api/family/emergencies/${patientId}`), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setEmergencies(data);
        }
      });
  };

  const handleLinkPatient = () => {
    fetch(getApiUrl("/api/family/link"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        patient_email: linkForm.identifier,
        relation: linkForm.relation
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setShowLinkForm(false);
          setLinkForm({ identifier: "", relation: "" });
          // Reload patients
          fetch(getApiUrl("/api/family/patients"), {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(res => res.json())
            .then(d => {
              if (d.success) setPatients(d.patients);
            });
        } else {
          setError(data.error || "Link failed");
        }
      });
  };

  if (loading) return <div className="dashboard-shell flex items-center justify-center text-brand-200 text-sm">Loading...</div>;
  if (error && !patients.length) return <div className="dashboard-shell flex items-center justify-center text-red-200 text-sm">{error}</div>;

  return (
    <div className="dashboard-shell">
      <div className="dashboard-inner max-w-6xl">
        <div className="card bg-slate-900 border-slate-800 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-purple-500 text-white p-5 sm:p-6">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Family Dashboard</h2>
            <p className="text-xs text-purple-100/90">
              Track emergencies and manage linked family profiles.
            </p>
          </div>

          <div className="p-4 sm:p-6 text-xs sm:text-sm text-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-semibold text-slate-100">Linked Patients</h3>
              <button
                onClick={() => setShowLinkForm(!showLinkForm)}
                className="btn-primary bg-purple-600 hover:bg-purple-500 shadow-purple-500/40 text-[11px] px-3 py-2"
              >
                + Link Patient
              </button>
            </div>

            {showLinkForm && (
              <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-4 mb-6">
                <h4 className="font-semibold mb-3 text-sm">Link a Family Member</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="field-label">Email or Phone</label>
                    <input
                      type="text"
                      value={linkForm.identifier}
                      onChange={e => setLinkForm(f => ({ ...f, identifier: e.target.value }))}
                      className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                      placeholder="patient@example.com"
                    />
                  </div>
                  <div>
                    <label className="field-label">Relation</label>
                    <input
                      type="text"
                      value={linkForm.relation}
                      onChange={e => setLinkForm(f => ({ ...f, relation: e.target.value }))}
                      className="input-field bg-slate-900/80 border-slate-700 text-slate-100"
                      placeholder="e.g., Spouse, Parent"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      onClick={handleLinkPatient}
                      className="btn-primary w-full bg-purple-600 hover:bg-purple-500 shadow-purple-500/40 text-[11px] px-3 py-2"
                    >
                      Link Patient
                    </button>
                  </div>
                </div>
              </div>
            )}

            {patients.length === 0 ? (
              <div className="text-center py-12 bg-slate-950/60 rounded-xl border border-slate-700 text-xs text-slate-300">
                <p className="mb-2">No linked patients yet</p>
                <p className="text-slate-500">
                  Link a family member to track their emergencies.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {patients.map((patient) => (
                  <div
                    key={patient.patient_id}
                    onClick={() => {
                      setSelectedPatient(patient);
                      loadEmergencies(patient.patient_id);
                    }}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedPatient?.patient_id === patient.patient_id
                        ? "border-purple-500 bg-purple-500/10"
                        : "border-slate-700 bg-slate-950/60 hover:border-purple-500/70"
                    }`}
                  >
                    <div className="font-semibold text-sm text-slate-100">{patient.name}</div>
                    <div className="text-xs text-slate-400 mt-1">{patient.relation}</div>
                    <div className="text-[11px] text-slate-500 mt-2">
                      {patient.email} • {patient.phone}
                    </div>
                    {!patient.verified && (
                      <span className="inline-block mt-2 px-2 py-1 bg-amber-500/10 text-amber-200 text-[10px] rounded-full border border-amber-500/40">
                        Pending Verification
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedPatient && (
              <div className="mt-6 border-t pt-6">
                <h3 className="text-sm font-semibold mb-3 text-slate-100">
                  Emergency Activity for {selectedPatient.name}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2 text-slate-200 text-xs">Recent QR Scans</h4>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {emergencies.scan_logs.length === 0 ? (
                        <div className="text-slate-500 text-xs">No scans yet</div>
                      ) : (
                        emergencies.scan_logs.map((log, i) => (
                          <div
                            key={i}
                            className="bg-slate-950/60 border border-slate-700 rounded-lg p-3 text-xs"
                          >
                            <div className="font-medium text-slate-100">
                              {new Date(log.timestamp).toLocaleString()}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {log.unlocked ? "Full Access" : "Quick Info"} • IP: {log.scanner_ip || "N/A"}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2 text-slate-200 text-xs">Emergency Events</h4>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {emergencies.emergency_events.length === 0 ? (
                        <div className="text-slate-500 text-xs">No emergency events</div>
                      ) : (
                        emergencies.emergency_events.map((event) => (
                          <div
                            key={event.event_id}
                            className="bg-slate-950/60 border border-slate-700 rounded-lg p-3 text-xs"
                          >
                            <div className="font-medium text-red-200">
                              {new Date(event.created_at).toLocaleString()}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              Status:{" "}
                              <span className="font-semibold text-slate-100">
                                {event.status}
                              </span>
                            </div>
                            <div className="flex space-x-2 mt-2">
                              {event.ambulance_called && (
                                <span className="px-2 py-1 bg-red-500/10 text-red-200 text-[10px] rounded-full border border-red-500/40">
                                  Ambulance Called
                                </span>
                              )}
                              {event.hospital_notified && (
                                <span className="px-2 py-1 bg-amber-500/10 text-amber-200 text-[10px] rounded-full border border-amber-500/40">
                                  Hospital Notified
                                </span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FamilyDashboard;

