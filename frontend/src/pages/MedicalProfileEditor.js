import React, { useState, useEffect } from "react";
import { getApiUrl } from "../config";

const emptyProfile = {
  blood_group: "",
  allergies: [],
  chronic_conditions: [],
  current_medications: [],
  critical_notes: ""
};

const MedicalProfileEditor = ({ profile, onSave }) => {
  const [edit, setEdit] = useState(false);
  // Spread emptyProfile first, then overwrite with actual profile data
  const [form, setForm] = useState({ ...emptyProfile, ...profile });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Sync state if profile prop updates (e.g., after an API fetch in parent)
  useEffect(() => {
    if (profile) {
      setForm(prev => ({ ...emptyProfile, ...profile }));
    }
  }, [profile]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleListChange = e => {
    const { name, value } = e.target;
    // Converts comma-separated string back into an array
    setForm(f => ({ 
      ...f, 
      [name]: value.split(",").map(v => v.trim()).filter(Boolean) 
    }));
  };

  const handleSave = () => {
    setSaving(true); 
    setError(""); 
    setSuccess(false);
    const token = localStorage.getItem("jwt");

    fetch(getApiUrl("/api/patient/medical_profile"), {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) { 
          setSuccess(true); 
          setEdit(false); 
          if (onSave) onSave(form); 
        } else {
          setError(data.error || "Save failed");
        }
        setSaving(false);
      })
      .catch(() => { 
        setError("Could not save."); 
        setSaving(false); 
      });
  };

  // VIEW MODE
  if (!edit) return (
    <div className="card bg-slate-900 border-slate-800 text-slate-100 p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="font-semibold text-sm text-slate-100 tracking-wide">
          Medical Profile
        </div>
        <button 
          onClick={() => setEdit(true)}
          className="btn-secondary text-[11px] px-3 py-1 bg-slate-900 border-slate-700 text-slate-100 hover:bg-slate-800"
        >
          Edit Profile
        </button>
      </div>
      
      <div className="space-y-2 text-xs">
        <div>
          <span className="text-slate-400">Blood Group:</span>{" "}
          <span className="font-semibold text-slate-100">
            {form.blood_group || "Not specified"}
          </span>
        </div>
        <div>
          <span className="text-slate-400">Allergies:</span>{" "}
          <span className="text-slate-100">
            {form.allergies?.length ? form.allergies.join(", ") : "None"}
          </span>
        </div>
        <div>
          <span className="text-slate-400">Chronic Conditions:</span>{" "}
          <span className="text-slate-100">
            {form.chronic_conditions?.length ? form.chronic_conditions.join(", ") : "None"}
          </span>
        </div>
        <div>
          <span className="text-slate-400">Medications:</span>{" "}
          <span className="text-slate-100">
            {form.current_medications?.length ? form.current_medications.join(", ") : "None"}
          </span>
        </div>
        <div className="pt-2 border-t border-slate-800">
          <span className="text-slate-400 block mb-1">Critical Notes:</span>
          <p className="italic text-slate-100 text-xs">
            {form.critical_notes || "No critical notes."}
          </p>
        </div>
      </div>
      
      {success && (
        <div className="text-emerald-200 text-[11px] mt-3">
          ✓ Profile updated successfully
        </div>
      )}
    </div>
  );

  // EDIT MODE
  return (
    <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-700">
      <div className="font-semibold text-sm mb-3 text-slate-100">Edit Medical Profile</div>
      
      <div className="space-y-3">
        <div>
          <label className="field-label">Blood Group</label>
          <input 
            name="blood_group" 
            value={form.blood_group || ""} 
            onChange={handleChange}
            className="input-field bg-slate-900/80 border-slate-700 text-slate-100 max-w-[150px]" 
            placeholder="e.g. A+" 
          />
        </div>

        <div>
          <label className="field-label">Allergies (comma separated)</label>
          <input 
            name="allergies" 
            value={form.allergies?.join(", ") || ""} 
            onChange={handleListChange}
            className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
            placeholder="Peanuts, Penicillin..." 
          />
        </div>

        <div>
          <label className="field-label">Chronic Conditions (comma separated)</label>
          <input 
            name="chronic_conditions" 
            value={form.chronic_conditions?.join(", ") || ""} 
            onChange={handleListChange}
            className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
            placeholder="Diabetes, Asthma..." 
          />
        </div>

        <div>
          <label className="field-label">Current Medications (comma separated)</label>
          <input 
            name="current_medications" 
            value={form.current_medications?.join(", ") || ""} 
            onChange={handleListChange}
            className="input-field bg-slate-900/80 border-slate-700 text-slate-100" 
            placeholder="Metformin, Albuterol..." 
          />
        </div>

        <div>
          <label className="field-label">Critical Notes</label>
          <textarea 
            name="critical_notes" 
            value={form.critical_notes || ""} 
            onChange={handleChange}
            className="input-field bg-slate-900/80 border-slate-700 text-slate-100 min-h-[80px]" 
            placeholder="Any urgent information for doctors..."
          />
        </div>
      </div>

      {error && (
        <div className="text-red-200 text-[11px] mt-2 font-medium bg-red-500/10 border border-red-500/40 rounded px-2 py-1">
          {error}
        </div>
      )}
      
      <div className="mt-5 flex items-center">
        <button 
          onClick={handleSave} 
          disabled={saving} 
          className="btn-primary px-6 py-2 bg-brand-500 hover:bg-brand-400 shadow-brand-500/40 disabled:bg-slate-500 disabled:shadow-none text-sm"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
        <button 
          onClick={() => { setEdit(false); setError(""); }} 
          className="ml-3 px-4 py-2 text-xs text-slate-400 hover:text-slate-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default MedicalProfileEditor;