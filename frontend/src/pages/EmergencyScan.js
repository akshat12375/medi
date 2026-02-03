import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import OtpModal from "./OtpModal";
import { getApiUrl, API_URL } from "../config";

const EmergencyScan = () => {
  const { token } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Check if token is missing
  useEffect(() => {
    if (!token) {
      setError("Invalid QR code: No token found in URL");
      setLoading(false);
    }
  }, [token]);
  const [showOtp, setShowOtp] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [actionStatus, setActionStatus] = useState("");
  
  useEffect(() => {
    if (!token) {
      return; // Early return if no token
    }
    
    // Get location first, then scan QR
    getLocation().then(location => {
      // URL encode the token to handle special characters
      // Note: encodeURIComponent handles all special chars including hyphens if needed
      const encodedToken = encodeURIComponent(token);
      console.log("Scanning QR with token:", token.substring(0, 20) + "...");
      console.log("Encoded token:", encodedToken.substring(0, 30) + "...");
      
      let url = getApiUrl(`/api/qr/scan/${encodedToken}`);
      if (location) {
        // Add location as query parameter
        const locParam = encodeURIComponent(JSON.stringify(location));
        url += `?loc=${locParam}`;
      }
      console.log("API URL:", url);
      console.log("API Base URL:", API_URL || "Using relative path");
      
      fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
        .then((res) => {
          console.log("Response status:", res.status);
          if (!res.ok) {
            // If 404, the QR might be invalid or expired
            if (res.status === 404) {
              return res.json().then(data => {
                console.error("404 Error:", data);
                throw new Error(data.error || "QR code not found or expired");
              }).catch(() => {
                // If response is not JSON, it might be a routing issue
                throw new Error("QR code not found. Please ensure the QR code was generated in production and is still active.");
              });
            }
            // Try to get error message from response
            return res.text().then(text => {
              console.error("Error response:", text);
              throw new Error(`Server error: ${res.status}. ${text.substring(0, 100)}`);
            });
          }
          return res.json();
        })
        .then((data) => {
          console.log("Success response:", data);
          if (data.success) {
            setPatient(data.data);
          } else {
            setError(data.error || "QR Error");
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("QR scan error:", err);
          // Check if it's a network error
          if (err.message.includes("Failed to fetch") || err.message.includes("NetworkError")) {
            setError("Cannot connect to server. Please check your internet connection and ensure the backend is running.");
          } else {
            setError(err.message || "Could not contact server. Please check if the QR code is valid and not expired.");
          }
          setLoading(false);
        });
    });
  }, [token]);

  const getLocation = () => {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
          },
          () => resolve(null)
        );
      } else {
        resolve(null);
      }
    });
  };

  const handleEmergencyAction = async (action) => {
    setActionStatus("");
    const location = await getLocation();
    const encodedToken = encodeURIComponent(token);
    
    fetch(getApiUrl(`/api/emergency/action/${encodedToken}`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, location })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setActionStatus(data.message || "Action completed");
          setTimeout(() => setActionStatus(""), 5000);
          
          if (action === "call_ambulance") {
            // In production, this would trigger actual ambulance dispatch
            alert("🚑 Ambulance has been notified! Help is on the way.");
          } else if (action === "notify_contacts") {
            const smsResults = data.sms_results || {};
            const sentCount = smsResults.sent || 0;
            const totalCount = smsResults.total || data.contacts?.length || 0;
            const errors = smsResults.errors || [];
            const details = smsResults.details || [];
            
            if (sentCount > 0) {
              alert(`📱 Emergency SMS sent to ${sentCount} of ${totalCount} contacts!\n\nContacts notified:\n${data.contacts?.map(c => `• ${c.name} (${c.phone})`).join("\n") || "All contacts"}`);
            } else {
              let errorMsg = `⚠️ SMS notifications could not be sent.\n\n`;
              
              if (errors.length > 0) {
                errorMsg += `Configuration Error:\n${errors.join('\n')}\n\n`;
              }
              
              if (details.length > 0) {
                const failedDetails = details.filter(d => d.status === 'failed');
                if (failedDetails.length > 0) {
                  errorMsg += `Failed Contacts:\n${failedDetails.map(d => `• ${d.name} (${d.phone}): ${d.error || 'Failed'}`).join('\n')}\n\n`;
                }
              }
              
              errorMsg += `Contacts to notify:\n${data.contacts?.map(c => `• ${c.name} (${c.phone})`).join("\n") || "No contacts found"}\n\n`;
              errorMsg += `💡 Setup Guide: See SMS_QUICK_SETUP.md`;
              
              alert(errorMsg);
            }
          } else if (action === "notify_hospital") {
            alert("🏥 Nearest hospital has been notified!");
          }
        } else {
          setActionStatus(data.error || "Action failed");
        }
      })
      .catch(() => {
        setActionStatus("Network error. Please try again.");
      });
  };

  const handleShowMore = (otp = null) => {
    setOtpLoading(true);
    setOtpError("");
    const encodedToken = encodeURIComponent(token);
    fetch(getApiUrl(`/api/qr/unlock/${encodedToken}`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setExpanded(data.data);
          setShowOtp(false);
        } else {
          setOtpError(data.error || "OTP failed");
        }
        setOtpLoading(false);
      })
      .catch(() => {
        setOtpError("Could not unlock.");
        setOtpLoading(false);
      });
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-brand-200 text-lg">
        Loading emergency info...
      </div>
    );
  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-red-200 text-sm text-center px-6">
        {error}
      </div>
    );
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 bg-landing-pattern p-4">
      <div className="card bg-slate-900 border-slate-800 text-slate-100 p-6 sm:p-8 max-w-lg w-full">
        <h1 className="text-2xl sm:text-3xl mb-1 font-semibold text-emerald-200 text-center">
          Emergency Action
        </h1>
        <p className="text-[11px] text-slate-400 mb-4 text-center">
          Use these actions only in a real emergency. Every action is logged for safety and audit.
        </p>
        <div className="mb-4 rounded-xl bg-slate-900/70 border border-slate-700 px-4 py-3 text-sm text-left">
          <div className="text-slate-400 text-[11px] mb-1 uppercase tracking-wide">
            Patient
          </div>
          <div className="font-semibold text-slate-100 mb-1">{patient.name}</div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-slate-400 text-[11px] uppercase mb-0.5">Blood Group</div>
              <div className="text-base font-semibold text-red-200">
                {patient.blood_group || "Unknown"}
              </div>
            </div>
            <div>
              <div className="text-slate-400 text-[11px] uppercase mb-0.5">Allergies</div>
              <div className="text-xs text-slate-100">
                {patient.allergies.length ? patient.allergies.join(", ") : "None"}
              </div>
            </div>
          </div>
        </div>
        {actionStatus && (
          <div
            className={`mb-4 p-3 rounded-lg text-xs text-left border ${
              actionStatus.includes("error") || actionStatus.includes("failed")
                ? "bg-red-500/10 text-red-100 border-red-500/40"
                : "bg-emerald-500/10 text-emerald-100 border-emerald-500/40"
            }`}
          >
            {actionStatus}
          </div>
        )}
        <div className="mb-4 space-y-2">
          <button
            onClick={() => handleEmergencyAction("call_ambulance")}
            className="btn-primary w-full bg-red-600 hover:bg-red-500 shadow-red-600/40 text-sm sm:text-base"
          >
            🚑 Call Ambulance
          </button>
          <button
            onClick={() => handleEmergencyAction("notify_hospital")}
            className="btn-primary w-full bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 text-sm sm:text-base"
          >
            🏥 Notify Nearest Hospital
          </button>
          <button
            onClick={() => handleEmergencyAction("notify_contacts")}
            className="btn-primary w-full bg-amber-500 hover:bg-amber-400 shadow-amber-500/40 text-sm sm:text-base"
          >
            📱 Notify Emergency Contacts
          </button>
        </div>
        {!expanded && (
          <>
            <button
              className="btn-secondary w-full bg-slate-900/60 border-slate-700 text-slate-100 text-xs sm:text-sm mt-1"
              onClick={() => setShowOtp(true)}
            >
              Show More (OTP or Doctor ID Required)
            </button>
            <OtpModal
              open={showOtp}
              onClose={() => {
                setShowOtp(false);
                setOtpError("");
              }}
              onSubmit={handleShowMore}
              loading={otpLoading}
              error={otpError}
            />
          </>
        )}
        {expanded && (
          <div className="bg-slate-900/70 p-4 rounded-xl text-left mt-3 border border-slate-700 text-xs space-y-2">
            <div className="font-semibold text-slate-100">
              Additional Medical Information
            </div>
            <div>
              <span className="text-slate-400">Chronic Conditions:</span>{" "}
              <span className="text-slate-100">
                {expanded.chronic_conditions.length
                  ? expanded.chronic_conditions.join(", ")
                  : "None"}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Current Medications:</span>{" "}
              <span className="text-slate-100">
                {expanded.current_medications.length
                  ? expanded.current_medications.join(", ")
                  : "None"}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Critical Notes:</span>{" "}
              <span className="text-red-200 font-medium">
                {expanded.critical_notes || "None"}
              </span>
            </div>
          </div>
        )}
        <div className="text-[11px] text-slate-500 mt-3 text-center">
          For full details, OTP must be given by patient/family, or use doctor login.
        </div>
      </div>
    </div>
  );
};

export default EmergencyScan;
