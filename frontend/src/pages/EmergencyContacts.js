import React, { useEffect, useState } from "react";
import { getApiUrl } from "../config";

const EmergencyContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", relation: "", priority_order: 1 });
  const [saveStatus, setSaveStatus] = useState("");

  const token = localStorage.getItem("jwt");

  const loadContacts = () => {
    setLoading(true);
    fetch(getApiUrl("/api/patient/emergency_contacts"), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setContacts(data.contacts);
        else setErr(data.error || "Could not load contacts");
        setLoading(false);
      })
      .catch(() => {
        setErr("Network error");
        setLoading(false);
      });
  };
  useEffect(() => {
    loadContacts();
    // eslint-disable-next-line
  }, []);

  const resetForm = () => {
    setForm({ name: "", phone: "", relation: "", priority_order: 1 });
    setEditingId(null);
    setShowAdd(false);
  };

  const startEdit = (contact) => {
    setForm({
      name: contact.name,
      phone: contact.phone,
      relation: contact.relation,
      priority_order: contact.priority_order
    });
    setEditingId(contact.phone);
    setShowAdd(false);
  };

  const addContact = () => {
    setSaveStatus("");
    fetch(getApiUrl("/api/patient/emergency_contacts"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          resetForm();
          setSaveStatus("Contact added!");
          setTimeout(() => setSaveStatus(""), 3000);
          loadContacts();
        } else setSaveStatus(data.error || "Add failed");
      })
      .catch(() => setSaveStatus("Network error"));
  };

  const updateContact = (oldPhone) => {
    setSaveStatus("");
    fetch(getApiUrl(`/api/patient/emergency_contacts/${oldPhone}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          resetForm();
          setSaveStatus("Contact updated!");
          setTimeout(() => setSaveStatus(""), 3000);
          loadContacts();
        } else setSaveStatus(data.error || "Update failed");
      })
      .catch(() => setSaveStatus("Network error"));
  };

  const deleteContact = (phone) => {
    if (!window.confirm("Delete this emergency contact?")) return;
    fetch(getApiUrl(`/api/patient/emergency_contacts?phone=${encodeURIComponent(phone)}`), {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(() => loadContacts());
  };

  return (
    <div className="bg-slate-900/80 rounded-xl p-4 border border-slate-700 text-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-100 tracking-wide">
          Emergency Contacts
        </h3>
        <button 
          className="btn-primary bg-amber-500 hover:bg-amber-400 shadow-amber-500/40 text-[11px] px-3 py-2" 
          onClick={() => { resetForm(); setShowAdd(true); }}
        >
          {showAdd ? "Cancel" : "+ Add Contact"}
        </button>
      </div>
      {loading ? (
        <div className="text-brand-200 py-4 text-xs">Loading contacts...</div>
      ) : (
        <>
          {contacts.length === 0 ? (
            <div className="text-slate-500 py-4 text-center text-xs">
              No emergency contacts added yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {contacts.sort((a, b) => a.priority_order - b.priority_order).map((c, i) => (
                <div
                  key={i}
                  className="bg-slate-900 border border-slate-700 p-4 rounded-xl shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-semibold text-slate-100 text-sm">{c.name}</div>
                      <div className="text-xs text-slate-400 mt-1">{c.relation}</div>
                      <div className="text-xs text-brand-200 mt-1">{c.phone}</div>
                      <div className="text-[11px] text-slate-500 mt-2">
                        Priority: {c.priority_order}
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button 
                        onClick={() => startEdit(c)} 
                        className="text-[11px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 transition-colors"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => deleteContact(c.phone)} 
                        className="text-[11px] px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-200 border border-red-500/30 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {(showAdd || editingId) && (
        <div className="bg-slate-950/60 p-4 rounded-xl shadow-inner border border-slate-700 mt-2">
          <h4 className="font-semibold mb-3 text-sm text-slate-100">
            {editingId ? "Edit Contact" : "Add New Contact"}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="field-label">Name</label>
              <input 
                value={form.name} 
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="field-label">Phone</label>
              <input 
                value={form.phone} 
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
                placeholder="+1234567890"
              />
            </div>
            <div>
              <label className="field-label">Relation</label>
              <input 
                value={form.relation} 
                onChange={e => setForm(f => ({ ...f, relation: e.target.value }))} 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
                placeholder="e.g., Spouse, Parent, Friend"
              />
            </div>
            <div>
              <label className="field-label">Priority</label>
              <input 
                type="number" 
                min="1" 
                value={form.priority_order} 
                onChange={e => setForm(f => ({ ...f, priority_order: +e.target.value }))} 
                className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
              />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-3">
            <button 
              onClick={editingId ? () => updateContact(editingId) : addContact} 
              className="btn-primary bg-amber-500 hover:bg-amber-400 shadow-amber-500/40 text-xs"
            >
              {editingId ? "Update Contact" : "Add Contact"}
            </button>
            <button 
              onClick={resetForm} 
              className="btn-secondary text-xs bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800"
            >
              Cancel
            </button>
            {saveStatus && (
              <span
                className={`text-[11px] ${
                  saveStatus.includes("error") || saveStatus.includes("failed")
                    ? "text-red-200"
                    : "text-emerald-200"
                }`}
              >
                {saveStatus}
              </span>
            )}
          </div>
        </div>
      )}
      {err && (
        <div className="text-red-200 text-[11px] mt-2 bg-red-500/10 border border-red-500/40 rounded px-2 py-1">
          {err}
        </div>
      )}
    </div>
  );
};

export default EmergencyContacts;
