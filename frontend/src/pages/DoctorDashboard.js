import React, { useEffect, useState } from "react";
import { getApiUrl } from "../config";

const DoctorDashboard = () => {
  const [emergencies, setEmergencies] = useState([]);
  const [selectedEmergency, setSelectedEmergency] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("jwt");

  useEffect(() => {
    if (!token) {
      setError("Not logged in");
      setLoading(false);
      return;
    }
    fetch(getApiUrl("/api/doctor/emergencies"), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setEmergencies(data.emergencies);
        } else {
          setError(data.error || "Could not load emergencies");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error");
        setLoading(false);
      });
  }, [token]);

  const loadPatientData = (patientId) => {
    fetch(getApiUrl(`/api/doctor/patient/${patientId}`), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setPatientData(data.patient);
        }
      });
  };

  const updateEmergencyStatus = (eventId, status) => {
    fetch(getApiUrl(`/api/doctor/emergency/${eventId}/update`), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status, hospital_notified: true })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // Reload emergencies
          fetch(getApiUrl("/api/doctor/emergencies"), {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(res => res.json())
            .then(d => {
              if (d.success) setEmergencies(d.emergencies);
            });
        }
      });
  };

  if (loading) return <div className="dashboard-shell flex items-center justify-center text-brand-200 text-sm">Loading...</div>;
  if (error && !emergencies.length) return <div className="dashboard-shell flex items-center justify-center text-red-200 text-sm">{error}</div>;

  return (
    <div className="dashboard-shell">
      <div className="dashboard-inner max-w-7xl">
        <div className="card bg-slate-900 border-slate-800 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white p-5 sm:p-6">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Doctor/Hospital Dashboard</h2>
            <p className="text-xs text-emerald-50/90">
              View incoming emergencies and structured patient data.
            </p>
          </div>

          <div className="p-4 sm:p-6 text-xs sm:text-sm text-slate-100">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <h3 className="text-sm font-semibold mb-3 text-slate-100">
                  Active Emergencies
                </h3>
                {emergencies.length === 0 ? (
                  <div className="text-center py-10 bg-slate-950/60 rounded-xl border border-slate-700 text-xs text-slate-400">
                    No active emergencies
                  </div>
                ) : (
                  <div className="space-y-3">
                    {emergencies.map((emergency) => (
                      <div
                        key={emergency.event_id}
                        onClick={() => {
                          setSelectedEmergency(emergency);
                          if (emergency.patient_id) {
                            loadPatientData(emergency.patient_id);
                          }
                        }}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedEmergency?.event_id === emergency.event_id
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-slate-700 bg-slate-950/60 hover:border-emerald-400/70"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-semibold text-sm text-slate-100">
                              {emergency.patient_name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {new Date(emergency.created_at).toLocaleString()}
                            </div>
                            {emergency.location && (
                              <div className="text-[11px] text-slate-400 mt-1">
                                📍 {JSON.stringify(emergency.location)}
                              </div>
                            )}
                            <div className="flex space-x-2 mt-2 text-[11px]">
                              {emergency.blood_group && (
                                <span className="px-2 py-1 bg-red-500/10 text-red-200 rounded-full border border-red-500/40">
                                  Blood: {emergency.blood_group}
                                </span>
                              )}
                              {emergency.allergies && emergency.allergies.length > 0 && (
                                <span className="px-2 py-1 bg-amber-500/10 text-amber-200 rounded-full border border-amber-500/40">
                                  Allergies: {emergency.allergies.join(", ")}
                                </span>
                              )}
                            </div>
                            <div className="flex space-x-2 mt-2 text-[11px]">
                              {emergency.ambulance_called && (
                                <span className="px-2 py-1 bg-red-500/10 text-red-200 rounded-full border border-red-500/40">
                                  🚑 Ambulance Called
                                </span>
                              )}
                              {emergency.hospital_notified && (
                                <span className="px-2 py-1 bg-brand-500/10 text-brand-200 rounded-full border border-brand-500/40">
                                  🏥 Hospital Notified
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="ml-4">
                            <span className={`px-3 py-1 rounded text-xs font-medium ${
                              emergency.status === "active" ? "bg-red-100 text-red-700" :
                              emergency.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {emergency.status}
                            </span>
                          </div>
                        </div>
                        {selectedEmergency?.event_id === emergency.event_id && (
                          <div className="mt-4 pt-4 border-t">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateEmergencyStatus(emergency.event_id, "handled");
                              }}
                              className="btn-primary bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/40 text-[11px] px-4 py-2 mr-2"
                            >
                              Mark as Handled
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateEmergencyStatus(emergency.event_id, "active");
                              }}
                              className="btn-primary bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-[11px] px-4 py-2"
                            >
                              Notify Hospital
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-1">
                <h3 className="text-sm font-semibold mb-3 text-slate-100">Patient Details</h3>
                {selectedEmergency && patientData ? (
                  <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-4">
                    <div className="font-semibold text-sm mb-2 text-slate-100">
                      {patientData.name}
                    </div>
                    <div className="text-xs text-slate-400 mb-4">
                      <div>{patientData.email}</div>
                      <div>{patientData.phone}</div>
                    </div>

                    {patientData.medical_profile && (
                      <div className="mb-4">
                        <div className="font-semibold text-xs mb-2 text-slate-200">
                          Medical Profile
                        </div>
                        <div className="text-xs space-y-1 text-slate-200">
                          <div>
                            <span className="font-medium text-slate-400">Blood Group:</span>{" "}
                            {patientData.medical_profile.blood_group || "Not specified"}
                          </div>
                          <div>
                            <span className="font-medium text-slate-400">Allergies:</span>{" "}
                            {patientData.medical_profile.allergies?.length
                              ? patientData.medical_profile.allergies.join(", ")
                              : "None"}
                          </div>
                          <div>
                            <span className="font-medium text-slate-400">
                              Chronic Conditions:
                            </span>{" "}
                            {patientData.medical_profile.chronic_conditions?.length
                              ? patientData.medical_profile.chronic_conditions.join(", ")
                              : "None"}
                          </div>
                          <div>
                            <span className="font-medium text-slate-400">Medications:</span>{" "}
                            {patientData.medical_profile.current_medications?.length
                              ? patientData.medical_profile.current_medications.join(", ")
                              : "None"}
                          </div>
                          {patientData.medical_profile.critical_notes && (
                            <div className="mt-2 p-2 bg-red-500/10 border border-red-500/40 rounded">
                              <span className="font-medium text-red-200">Critical Notes:</span>
                              <div className="text-red-100 text-[11px] mt-1">
                                {patientData.medical_profile.critical_notes}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {patientData.emergency_contacts && patientData.emergency_contacts.length > 0 && (
                      <div>
                        <div className="font-semibold text-xs mb-2 text-slate-200">
                          Emergency Contacts
                        </div>
                        <div className="space-y-2">
                          {patientData.emergency_contacts.map((contact, i) => (
                            <div key={i} className="text-xs bg-slate-900 p-2 rounded border border-slate-700">
                              <div className="font-medium text-slate-100">{contact.name}</div>
                              <div className="text-slate-300">{contact.phone}</div>
                              <div className="text-[11px] text-slate-500">{contact.relation}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-6 text-center">
                    <p className="text-slate-500 text-xs">
                      Select an emergency to view patient details
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;

