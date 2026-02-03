import React, { useEffect, useState } from "react";
import { getApiUrl } from "../config";

const AmbulanceDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("jwt");

  useEffect(() => {
    if (!token) {
      setError("Not logged in");
      setLoading(false);
      return;
    }
    fetchRequests();
    // Refresh every 30 seconds
    const interval = setInterval(fetchRequests, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const fetchRequests = () => {
    fetch(getApiUrl("/api/ambulance/requests"), {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setRequests(data.requests);
        } else {
          setError(data.error || "Could not load requests");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Network error");
        setLoading(false);
      });
  };

  const updateStatus = (eventId, status) => {
    fetch(getApiUrl(`/api/ambulance/request/${eventId}/status`), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          fetchRequests();
        }
      });
  };

  if (loading) return <div className="dashboard-shell flex items-center justify-center text-brand-200 text-sm">Loading...</div>;
  if (error && !requests.length) return <div className="dashboard-shell flex items-center justify-center text-red-200 text-sm">{error}</div>;

  return (
    <div className="dashboard-shell">
      <div className="dashboard-inner max-w-7xl">
        <div className="card bg-slate-900 border-slate-800 overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-red-500 text-white p-5 sm:p-6">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Ambulance Dashboard</h2>
            <p className="text-xs text-red-50/90">
              Respond to incoming emergency requests in real time.
            </p>
          </div>

          <div className="p-4 sm:p-6 text-xs sm:text-sm text-slate-100">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <h3 className="text-sm font-semibold mb-3 text-slate-100">
                  Emergency Requests
                </h3>
                {requests.length === 0 ? (
                  <div className="text-center py-10 bg-slate-950/60 rounded-xl border border-slate-700 text-xs text-slate-400">
                    No active emergency requests
                  </div>
                ) : (
                  <div className="space-y-3">
                    {requests.map((request) => (
                      <div
                        key={request.event_id}
                        onClick={() => setSelectedRequest(request)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedRequest?.event_id === request.event_id
                            ? "border-red-500 bg-red-500/10"
                            : "border-slate-700 bg-slate-950/60 hover:border-red-500/60"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-semibold text-sm text-red-100">
                              {request.patient_name}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              🚨 Emergency at {new Date(request.created_at).toLocaleString()}
                            </div>
                            {request.location && (
                              <div className="text-[11px] text-slate-300 mt-2 font-medium">
                                📍 Location: {JSON.stringify(request.location)}
                              </div>
                            )}
                            <div className="flex flex-wrap gap-2 mt-3 text-[11px]">
                              {request.blood_group && (
                                <span className="px-3 py-1 bg-red-500/10 text-red-200 rounded-full border border-red-500/40 font-semibold">
                                  Blood: {request.blood_group}
                                </span>
                              )}
                              {request.allergies && request.allergies.length > 0 && (
                                <span className="px-3 py-1 bg-amber-500/10 text-amber-200 rounded-full border border-amber-500/40">
                                  ⚠️ Allergies: {request.allergies.join(", ")}
                                </span>
                              )}
                              {request.critical_notes && (
                                <span className="px-3 py-1 bg-orange-500/10 text-orange-200 rounded-full border border-orange-500/40">
                                  ⚡ Critical Notes Available
                                </span>
                              )}
                            </div>
                            {request.emergency_contacts && request.emergency_contacts.length > 0 && (
                              <div className="mt-3 text-[11px]">
                                <span className="font-medium">Emergency Contacts:</span>
                                <div className="mt-1 space-y-1">
                                  {request.emergency_contacts.map((contact, i) => (
                                    <div key={i} className="text-gray-700">
                                      {contact.name} ({contact.relation}): {contact.phone}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <span className={`px-3 py-1 rounded text-xs font-medium ${
                              request.status === "active" ? "bg-red-100 text-red-700" :
                              request.status === "en_route" ? "bg-blue-100 text-blue-700" :
                              request.status === "arrived" ? "bg-green-100 text-green-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {request.status || "pending"}
                            </span>
                          </div>
                        </div>
                        {selectedRequest?.event_id === request.event_id && (
                          <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(request.event_id, "en_route");
                              }}
                              className="btn-primary bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-[11px] px-4 py-2"
                            >
                              🚑 En Route
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(request.event_id, "arrived");
                              }}
                              className="btn-primary bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/40 text-[11px] px-4 py-2"
                            >
                              ✓ Arrived
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(request.event_id, "transporting");
                              }}
                              className="btn-primary bg-purple-600 hover:bg-purple-500 shadow-purple-500/40 text-[11px] px-4 py-2"
                            >
                              🏥 Transporting
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus(request.event_id, "completed");
                              }}
                              className="btn-secondary bg-slate-900 border-slate-700 text-[11px] px-4 py-2"
                            >
                              ✓ Complete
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
                {selectedRequest ? (
                  <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-4 sticky top-4 text-xs">
                    <div className="font-semibold text-sm mb-2 text-red-100">
                      {selectedRequest.patient_name}
                    </div>
                    
                    {selectedRequest.location && (
                      <div className="mb-4">
                        <div className="font-semibold text-[11px] mb-1 text-slate-300">Location</div>
                        <div className="text-[11px] text-slate-200 bg-slate-900 p-2 rounded border border-slate-700">
                          {JSON.stringify(selectedRequest.location)}
                        </div>
                      </div>
                    )}

                    {selectedRequest.blood_group && (
                      <div className="mb-3">
                        <div className="font-semibold text-[11px] mb-1 text-slate-300">
                          Blood Group
                        </div>
                        <div className="text-lg font-bold text-red-200">
                          {selectedRequest.blood_group}
                        </div>
                      </div>
                    )}

                    {selectedRequest.allergies && selectedRequest.allergies.length > 0 && (
                      <div className="mb-3">
                        <div className="font-semibold text-[11px] mb-1 text-slate-300">
                          Allergies
                        </div>
                        <div className="text-[11px] text-amber-100 bg-amber-500/10 p-2 rounded border border-amber-500/40">
                          {selectedRequest.allergies.join(", ")}
                        </div>
                      </div>
                    )}

                    {selectedRequest.critical_notes && (
                      <div className="mb-3">
                        <div className="font-semibold text-[11px] mb-1 text-slate-300">
                          Critical Notes
                        </div>
                        <div className="text-[11px] text-red-100 bg-red-500/10 p-2 rounded border border-red-500/40">
                          {selectedRequest.critical_notes}
                        </div>
                      </div>
                    )}

                    {selectedRequest.emergency_contacts && selectedRequest.emergency_contacts.length > 0 && (
                      <div>
                        <div className="font-semibold text-[11px] mb-2 text-slate-300">
                          Emergency Contacts
                        </div>
                        <div className="space-y-2">
                          {selectedRequest.emergency_contacts.map((contact, i) => (
                            <div
                              key={i}
                              className="bg-slate-900 p-2 rounded text-[11px] border border-slate-700"
                            >
                              <div className="font-medium text-slate-100">{contact.name}</div>
                              <div className="text-slate-300">{contact.phone}</div>
                              <div className="text-[10px] text-slate-500">{contact.relation}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-950/60 border border-slate-700 rounded-xl p-6 text-center">
                    <p className="text-slate-500 text-xs">
                      Select a request to view patient details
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

export default AmbulanceDashboard;

