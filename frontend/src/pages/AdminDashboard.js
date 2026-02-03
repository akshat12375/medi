import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiUrl } from "../config";

const AdminDashboard = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPendingUsers();
    fetchAllUsers();
  }, []);

  const fetchPendingUsers = async () => {
    const token = localStorage.getItem("jwt");
    try {
      const res = await fetch(getApiUrl("/api/admin/pending-users"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setPendingUsers(data.users);
      } else if (res.status === 403) {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchAllUsers = async () => {
    const token = localStorage.getItem("jwt");
    try {
      const res = await fetch(getApiUrl("/api/admin/users"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setAllUsers(data.users);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApprove = async (userId) => {
    const token = localStorage.getItem("jwt");
    try {
      const res = await fetch(getApiUrl(`/api/admin/approve-user/${userId}`), {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`✅ User approved successfully`);
        setTimeout(() => setMessage(""), 3000);
        fetchPendingUsers();
        fetchAllUsers();
      } else {
        setMessage(`❌ ${data.error || "Failed to approve user"}`);
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      setMessage("❌ Network error");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleReject = async (userId) => {
    const reason = prompt("Enter rejection reason (optional):");
    const token = localStorage.getItem("jwt");
    try {
      const res = await fetch(getApiUrl(`/api/admin/reject-user/${userId}`), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason: reason || "" }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`✅ User rejected`);
        setTimeout(() => setMessage(""), 3000);
        fetchPendingUsers();
        fetchAllUsers();
      } else {
        setMessage(`❌ ${data.error || "Failed to reject user"}`);
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      setMessage("❌ Network error");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-shell flex items-center justify-center bg-slate-950">
        <div className="text-brand-200 text-sm">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-shell bg-slate-950">
      <div className="dashboard-inner max-w-6xl">
        <div className="card bg-slate-900 border-slate-800 p-6 mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-100 mb-1">
            Admin Dashboard
          </h1>
          <p className="text-xs text-slate-400">Manage user approvals and access.</p>
        </div>

        {message && (
          <div className={`mb-4 p-4 rounded-lg ${
            message.includes("✅")
              ? "bg-emerald-500/10 text-emerald-100 border border-emerald-500/40"
              : "bg-red-500/10 text-red-100 border border-red-500/40"
          }`}>
            {message}
          </div>
        )}

        <div className="card bg-slate-900 border-slate-800">
          <div className="border-b border-slate-800">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab("pending")}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === "pending"
                    ? "border-b-2 border-brand-400 text-brand-200"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                Pending Approvals ({pendingUsers.length})
              </button>
              <button
                onClick={() => setActiveTab("all")}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === "all"
                    ? "border-b-2 border-brand-400 text-brand-200"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                All Users ({allUsers.length})
              </button>
            </nav>
          </div>

          <div className="p-4 sm:p-6 text-xs sm:text-sm text-slate-100">
            {activeTab === "pending" && (
              <div>
                <h2 className="text-sm font-semibold text-slate-100 mb-3">
                  Pending User Approvals
                </h2>
                {pendingUsers.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 text-xs">
                    <p>No pending approvals</p>
                    <p className="mt-1">All users have been processed.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingUsers.map((user) => (
                      <div
                        key={user.user_id}
                        className="border border-slate-700 rounded-xl p-4 bg-slate-950/60 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-100 text-sm">
                              {user.name}
                            </h3>
                            <div className="mt-2 space-y-1 text-xs text-slate-300">
                              <p>
                                <span className="font-medium text-slate-400">Email:</span>{" "}
                                {user.email}
                              </p>
                              <p>
                                <span className="font-medium text-slate-400">Phone:</span>{" "}
                                {user.phone}
                              </p>
                              <p>
                                <span className="font-medium text-slate-400">Role:</span>{" "}
                                <span className="px-2 py-1 bg-brand-500/10 text-brand-200 rounded-full text-[11px] font-medium border border-brand-500/40">
                                  {user.role}
                                </span>
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Registered:{" "}
                                {new Date(user.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex space-x-2 ml-4">
                            <button
                              onClick={() => handleApprove(user.user_id)}
                              className="btn-primary px-4 py-2 bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/40 text-[11px]"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(user.user_id)}
                              className="btn-secondary px-4 py-2 bg-red-500/10 border-red-500/40 text-red-100 text-[11px] hover:bg-red-500/20"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "all" && (
              <div>
                <h2 className="text-sm font-semibold text-slate-100 mb-3">All Users</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-800 text-xs">
                    <thead className="bg-slate-950/60">
                      <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                          Registered
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-slate-950/60 divide-y divide-slate-800">
                      {allUsers.map((user) => (
                        <tr key={user.user_id}>
                          <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-100">
                            {user.name}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-300">
                            {user.email}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-300">
                            <span className="px-2 py-1 bg-brand-500/10 text-brand-200 rounded-full text-[11px] font-medium border border-brand-500/40">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs">
                            {user.status === "approved" && (
                              <span className="px-2 py-1 bg-emerald-500/10 text-emerald-200 rounded-full text-[11px] font-medium border border-emerald-500/40">
                                Approved
                              </span>
                            )}
                            {user.status === "pending" && (
                              <span className="px-2 py-1 bg-amber-500/10 text-amber-200 rounded-full text-[11px] font-medium border border-amber-500/40">
                                Pending
                              </span>
                            )}
                            {user.status === "rejected" && (
                              <span className="px-2 py-1 bg-red-500/10 text-red-200 rounded-full text-[11px] font-medium border border-red-500/40">
                                Rejected
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-300">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

