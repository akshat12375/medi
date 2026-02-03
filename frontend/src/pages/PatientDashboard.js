import React, { useEffect, useState } from "react";
import MedicalProfileEditor from "./MedicalProfileEditor";
import EmergencyContacts from "./EmergencyContacts";
import QRCodeSection from "./QRCodeSection";
import ScanLogs from "./ScanLogs";
import { getApiUrl } from "../config";

const PatientDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      setError("Not logged in.");
      setLoading(false);
      return;
    }
    fetch(getApiUrl("/api/patient/profile"), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProfile(data.data);
        } else {
          setError(data.error || "Profile load failed");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Could not fetch profile");
        setLoading(false);
      });
  }, []);

  const updateMedicalProfileLocal = p => setProfile(prf => ({ ...prf, medical_profile: { ...p } }));

  if (loading) return <div className="dashboard-shell flex items-center justify-center text-brand-200 text-sm">Loading dashboard...</div>;
  if (error) return <div className="dashboard-shell flex items-center justify-center text-red-200 text-sm">{error}</div>;
  
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "medical", label: "Medical Profile" },
    { id: "contacts", label: "Emergency Contacts" },
    { id: "qr", label: "QR Code" },
    { id: "history", label: "Scan History" },
  ];

  return (
    <div className="dashboard-shell">
      <div className="dashboard-inner max-w-5xl">
        <div className="card bg-slate-900 border-slate-800 overflow-hidden">
          <div className="bg-gradient-to-r from-brand-600 to-brand-500 text-white p-5 sm:p-6">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Patient Dashboard</h2>
            <div className="text-xs text-brand-50/80">
              <span className="font-semibold">{profile.name}</span> • {profile.email} •{" "}
              {profile.phone}
            </div>
          </div>
          
          <div className="border-b border-slate-800">
            <nav className="flex space-x-1 px-4 overflow-x-auto text-xs" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-brand-400 text-brand-200"
                      : "border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-600"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 sm:p-6 text-xs sm:text-sm text-slate-100">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-700">
                    <div className="text-[11px] text-slate-400 uppercase mb-1">
                      Account Status
                    </div>
                    <div className="text-xl font-semibold text-emerald-200">Active</div>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-700">
                    <div className="text-[11px] text-slate-400 uppercase mb-1">
                      QR Status
                    </div>
                    <div className="text-xl font-semibold text-emerald-200">
                      {profile.medical_profile ? "Ready" : "Setup Required"}
                    </div>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-700">
                    <div className="text-[11px] text-slate-400 uppercase mb-1">
                      Member Since
                    </div>
                    <div className="text-sm font-semibold text-slate-100">
                      {profile.created_at && new Date(profile.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="bg-slate-950/60 border-l-4 border-brand-400 p-4 rounded-xl text-xs text-slate-200">
                  <p className="font-medium mb-1">Quick Actions</p>
                  <p className="text-slate-300">
                    Complete your medical profile and generate your emergency QR code to make sure
                    responders see the right information first.
                  </p>
                </div>
                <div className="rounded-xl">
                  <MedicalProfileEditor profile={profile.medical_profile || {}} onSave={updateMedicalProfileLocal} />
                </div>
              </div>
            )}

            {activeTab === "medical" && (
              <div className="rounded-xl">
                <MedicalProfileEditor profile={profile.medical_profile || {}} onSave={updateMedicalProfileLocal} />
              </div>
            )}

            {activeTab === "contacts" && (
              <div>
                <EmergencyContacts />
              </div>
            )}

            {activeTab === "qr" && (
              <div>
                <QRCodeSection />
              </div>
            )}

            {activeTab === "history" && (
              <div>
                <ScanLogs />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
