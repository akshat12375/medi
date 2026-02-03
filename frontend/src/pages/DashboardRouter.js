import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PatientDashboard from "./PatientDashboard";
import FamilyDashboard from "./FamilyDashboard";
import DoctorDashboard from "./DoctorDashboard";
import AmbulanceDashboard from "./AmbulanceDashboard";
import AdminDashboard from "./AdminDashboard";
import { getApiUrl } from "../config";

const DashboardRouter = () => {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      navigate("/login");
      return;
    }
    // Decode JWT to get role (simplified - in production use proper JWT decode)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setRole(payload.role);
      setLoading(false);
    } catch (e) {
      // Fallback: fetch user profile
      fetch(getApiUrl("/api/patient/profile"), {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setRole(data.data.role);
          } else {
            navigate("/login");
          }
          setLoading(false);
        })
        .catch(() => {
          navigate("/login");
          setLoading(false);
        });
    }
  }, [navigate]);

  if (loading) return <div className="p-8 text-lg text-blue-800">Loading...</div>;

  // Check user status from JWT
  const token = localStorage.getItem("jwt");
  let userStatus = "approved";
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    userStatus = payload.status || "approved";
  } catch (e) {
    // Fallback: fetch user profile to check status
  }

  // Show pending message for restricted roles
  const restrictedRoles = ['doctor', 'ambulance', 'corporate_admin', 'super_admin'];
  if (restrictedRoles.includes(role) && userStatus === 'pending') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-xl p-8 text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Account Pending Approval</h1>
          <p className="text-gray-600 mb-4">
            Your account is currently under review by an administrator.
          </p>
          <p className="text-sm text-gray-500">
            You will be notified via email once your account has been approved.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem("jwt");
              localStorage.removeItem("refresh_token");
              navigate("/login");
            }}
            className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  if (role === "super_admin") return <AdminDashboard />;
  if (role === "patient") return <PatientDashboard />;
  if (role === "family") return <FamilyDashboard />;
  if (role === "doctor") return <DoctorDashboard />;
  if (role === "ambulance") return <AmbulanceDashboard />;
  // Add other role dashboards here
  return <PatientDashboard />; // Default fallback
};

export default DashboardRouter;

