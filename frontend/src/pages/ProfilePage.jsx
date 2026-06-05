import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ImagePlus, PencilLine, Save, Trash2, User, HeartPulse, Settings, Phone } from "lucide-react";
import { addEmergencyContact, changePassword, deleteAccount, deleteEmergencyContact, getProfile, updateMedical, updateProfile, updateEmergencyContact } from "../api";
import LoadingCard from "../components/LoadingCard";

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState(null);

  const [personalEditing, setPersonalEditing] = useState(false);
  const [personalDraft, setPersonalDraft] = useState({
    name: "",
    phone: "",
  });

  const [avatarDataUrl, setAvatarDataUrl] = useState("");
  const avatarKey = useMemo(() => {
    const id = profile?._id || profile?.id || profile?.email || "unknown";
    return `medsimplify-avatar:${id}`;
  }, [profile]);

  const [medicalEditing, setMedicalEditing] = useState(false);
  const [medicalDraft, setMedicalDraft] = useState({
    bloodGroup: "",
    allergies: "",
    conditions: "",
    medications: "",
    notes: "",
  });

  const [contactDraft, setContactDraft] = useState({
    id: "",
    name: "",
    relation: "",
    phone: "+91",
  });
  const [contactSaving, setContactSaving] = useState(false);

  const [passwordDraft, setPasswordDraft] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [pwSaving, setPwSaving] = useState(false);

  const canSavePersonal = useMemo(() => {
    if (!personalEditing) return false;
    return (
      personalDraft.name.trim().length >= 2 &&
      personalDraft.phone.trim().length >= 0
    );
  }, [personalDraft, personalEditing]);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await getProfile();
      setProfile(data.profile);
      setPersonalDraft({
        name: data.profile?.name || "",
        phone: data.profile?.phone || "",
      });
      setMedicalDraft({
        bloodGroup: data.profile?.medicalInfo?.bloodGroup || "",
        allergies: data.profile?.medicalInfo?.allergies || "",
        conditions: data.profile?.medicalInfo?.conditions || "",
        medications: data.profile?.medicalInfo?.medications || "",
        notes: data.profile?.medicalInfo?.notes || "",
      });
    } catch (e) {
      setError(e.message || "Failed to load profile.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!avatarKey) return;
    const cached = localStorage.getItem(avatarKey) || "";
    setAvatarDataUrl(cached);
  }, [avatarKey]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startPersonalEdit() {
    setSuccess("");
    setError("");
    setPersonalEditing(true);
  }

  function cancelPersonalEdit() {
    if (!profile) return;
    setPersonalEditing(false);
    setPersonalDraft({
      name: profile.name || "",
      phone: profile.phone || "",
    });
  }

  async function savePersonal() {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const updated = await updateProfile({
        name: personalDraft.name,
        phone: personalDraft.phone,
      });
      setProfile(updated.profile);
      setPersonalEditing(false);
      setSuccess("Personal info saved successfully.");
    } catch (e) {
      setError(e.message || "Failed to save personal info.");
    } finally {
      setLoading(false);
    }
  }

  async function onAvatarFile(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file for profile photo.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photo must be under 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setAvatarDataUrl(dataUrl);
      localStorage.setItem(avatarKey, dataUrl);
      setSuccess("Profile photo saved locally.");
    };
    reader.readAsDataURL(file);
  }

  function startMedicalEdit() {
    setSuccess("");
    setError("");
    setMedicalEditing(true);
  }

  function cancelMedicalEdit() {
    if (!profile) return;
    setMedicalEditing(false);
    setMedicalDraft({
      bloodGroup: profile.medicalInfo?.bloodGroup || "",
      allergies: profile.medicalInfo?.allergies || "",
      conditions: profile.medicalInfo?.conditions || "",
      medications: profile.medicalInfo?.medications || "",
      notes: profile.medicalInfo?.notes || "",
    });
  }

  async function saveMedical() {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await updateMedical(medicalDraft);
      await load();
      setMedicalEditing(false);
      setSuccess("Medical info saved successfully.");
    } catch (e) {
      setError(e.message || "Failed to save medical info.");
    } finally {
      setLoading(false);
    }
  }

  function resetContactForm() {
    setContactDraft({ id: "", name: "", relation: "", phone: "+91" });
  }

  async function submitContact(e) {
    e.preventDefault();
    setContactSaving(true);
    setError("");
    setSuccess("");
    try {
      const payload = {
        name: contactDraft.name,
        relation: contactDraft.relation,
        phone: contactDraft.phone,
      };
      if (contactDraft.id) {
        await updateEmergencyContact(contactDraft.id, payload);
      } else {
        await addEmergencyContact(payload);
      }
      resetContactForm();
      await load();
      setSuccess("Emergency contact saved successfully.");
    } catch (e) {
      setError(e.message || "Failed to save emergency contact.");
    } finally {
      setContactSaving(false);
    }
  }

  async function removeContact(id) {
    setError("");
    setSuccess("");
    setContactSaving(true);
    try {
      await deleteEmergencyContact(id);
      await load();
      setSuccess("Emergency contact removed.");
    } catch (e) {
      setError(e.message || "Failed to remove contact.");
    } finally {
      setContactSaving(false);
    }
  }

  async function onChangePassword() {
    setPwSaving(true);
    setError("");
    setSuccess("");
    try {
      await changePassword(passwordDraft);
      setPasswordDraft({ currentPassword: "", newPassword: "" });
      setSuccess("Password updated successfully.");
    } catch (e) {
      setError(e.message || "Failed to change password.");
    } finally {
      setPwSaving(false);
    }
  }

  async function onDeleteAccount() {
    const ok = window.confirm("Delete your account? This action cannot be undone.");
    if (!ok) return;
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await deleteAccount();
      setProfile(null);
      setSuccess("Account deleted.");
      window.location.href = "/auth";
    } catch (e) {
      setError(e.message || "Failed to delete account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">

      {loading && <LoadingCard label="Loading profile data..." />}
      {error && (
        <div className="card-dark border-red-500/30 text-center !p-4 mb-6">
          <p className="text-red-400 text-sm font-semibold">{error}</p>
        </div>
      )}
      {success && (
        <div className="card-dark border-primary/30 text-center !p-4 mb-6">
          <p className="text-primary text-sm font-semibold">{success}</p>
        </div>
      )}

      {/* Dark Section: Personal Details */}
      <div className="card-dark relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <User className="h-48 w-48 text-white" />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Personal Settings</h2>
              <p className="text-xs font-bold text-primary uppercase tracking-widest">Account Details</p>
            </div>
            
            {!personalEditing ? (
              <button className="btn-secondary !px-4 !py-2 shadow-neumorphic-dark !bg-[#2a2d43] border-transparent hover:border-primary/50 text-white" onClick={startPersonalEdit}>
                <PencilLine className="h-4 w-4" /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button className="btn-secondary !px-4 !py-2 shadow-neumorphic-dark !bg-[#2a2d43] border-transparent text-white" onClick={cancelPersonalEdit}>
                  Cancel
                </button>
                <button className="btn-primary !px-4 !py-2" onClick={savePersonal} disabled={!canSavePersonal}>
                  Save
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
            <div className="relative group/avatar">
              <div className="h-28 w-28 overflow-hidden rounded-[32px] bg-[#2a2d43] shadow-neumorphic-dark flex items-center justify-center transition-all duration-300 border border-white/5 group-hover/avatar:border-primary/50 group-hover/avatar:shadow-glow-primary">
                {avatarDataUrl ? (
                  <img src={avatarDataUrl} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-10 w-10 text-slate-400" />
                )}
              </div>
              {personalEditing && (
                <label className="absolute inset-0 flex items-center justify-center bg-[#2a2d43]/80 rounded-[32px] cursor-pointer opacity-0 group-hover/avatar:opacity-100 transition-opacity backdrop-blur-sm">
                  <ImagePlus className="h-8 w-8 text-primary" />
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => onAvatarFile(e.target.files?.[0])} />
                </label>
              )}
            </div>
            <div className="text-center sm:text-left">
              <h4 className="text-3xl font-bold text-white mb-1">{profile?.name || "No Name Provided"}</h4>
              <p className="text-sm font-semibold text-slate-400 bg-[#2a2d43] px-4 py-2 rounded-full inline-block shadow-inner">{profile?.email}</p>
              {personalEditing && avatarDataUrl && (
                <button className="block mt-4 text-xs font-bold text-red-400 hover:text-red-300 uppercase tracking-widest transition-colors" onClick={() => { localStorage.removeItem(avatarKey); setAvatarDataUrl(""); }}>
                  Remove Photo
                </button>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
              <input className="input-field-dark" value={personalDraft.name} disabled={!personalEditing} onChange={(e) => setPersonalDraft((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Phone (India)</label>
              <input className="input-field-dark" value={personalDraft.phone} disabled={!personalEditing} placeholder="+91 9876543210" onChange={(e) => setPersonalDraft((p) => ({ ...p, phone: e.target.value }))} />
            </div>
          </div>
        </div>
      </div>

      {/* Light Section: Medical & Emergency Info */}
      <div className="card-light space-y-10">
        
        {/* Medical Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2a2d43] font-bold text-xl flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-primary" /> Medical Profile
            </h3>
            {!medicalEditing ? (
              <button className="text-primary font-bold text-xs uppercase tracking-widest hover:text-primary-dark" onClick={startMedicalEdit}>Edit</button>
            ) : (
              <div className="flex gap-3">
                <button className="text-[#6b7280] font-bold text-xs uppercase tracking-widest" onClick={cancelMedicalEdit}>Cancel</button>
                <button className="text-primary font-bold text-xs uppercase tracking-widest" onClick={saveMedical}>Save</button>
              </div>
            )}
          </div>
          
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Blood Group</label>
              <select className="input-field" value={medicalDraft.bloodGroup} disabled={!medicalEditing} onChange={(e) => setMedicalDraft((m) => ({ ...m, bloodGroup: e.target.value }))}>
                <option value="">Select Group</option>
                <option value="A+">A+</option><option value="A-">A-</option><option value="B+">B+</option><option value="B-">B-</option><option value="AB+">AB+</option><option value="AB-">AB-</option><option value="O+">O+</option><option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Known Allergies</label>
              <input className="input-field" value={medicalDraft.allergies} disabled={!medicalEditing} onChange={(e) => setMedicalDraft((m) => ({ ...m, allergies: e.target.value }))} placeholder="e.g., Penicillin" />
            </div>
          </div>
          <div className="mt-5">
            <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Existing Conditions</label>
            <input className="input-field" value={medicalDraft.conditions} disabled={!medicalEditing} onChange={(e) => setMedicalDraft((m) => ({ ...m, conditions: e.target.value }))} placeholder="e.g., Asthma" />
          </div>
        </div>

        <div className="h-px w-full bg-[#e6edf8]"></div>

        {/* Emergency Contacts Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2a2d43] font-bold text-xl flex items-center gap-2">
              <Phone className="h-5 w-5 text-accent-emergency" /> Emergency Contacts
            </h3>
          </div>

          <form onSubmit={submitContact} className="bg-white p-5 rounded-[24px] shadow-sm border border-[#e6edf8] mb-6">
            <div className="grid gap-4 sm:grid-cols-2 mb-4">
              <div>
                <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Contact Name</label>
                <input className="input-field bg-[#f4f7fc]" value={contactDraft.name} onChange={(e) => setContactDraft((c) => ({ ...c, name: e.target.value }))} placeholder="Name" required />
              </div>
              <div>
                <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Relationship</label>
                <input className="input-field bg-[#f4f7fc]" value={contactDraft.relation} onChange={(e) => setContactDraft((c) => ({ ...c, relation: e.target.value }))} placeholder="e.g. Father" required />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-2">Phone Number</label>
              <input className="input-field bg-[#f4f7fc]" value={contactDraft.phone} onChange={(e) => setContactDraft((c) => ({ ...c, phone: e.target.value }))} required />
            </div>
            <div className="flex justify-end gap-3">
              {contactDraft.id && <button type="button" className="text-[#6b7280] font-bold text-xs uppercase tracking-widest" onClick={resetContactForm} disabled={contactSaving}>Cancel</button>}
              <button type="submit" className="text-accent-emergency font-bold text-xs uppercase tracking-widest" disabled={contactSaving}>{contactDraft.id ? "Update" : "Add Contact"}</button>
            </div>
          </form>

          <div className="space-y-3">
            {(profile?.emergencyContacts || []).length === 0 ? (
              <p className="text-[#6b7280] text-sm text-center py-4">No contacts saved.</p>
            ) : (
              (profile?.emergencyContacts || []).map((c) => (
                <div key={c._id} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-[#e6edf8] shadow-sm">
                  <div>
                    <p className="text-[#2a2d43] font-bold text-base">{c.name} <span className="text-[10px] bg-[#e6edf8] px-2 py-1 rounded-md text-[#6b7280] uppercase ml-2">{c.relation}</span></p>
                    <p className="text-[#6b7280] text-sm font-mono mt-1">{c.phone}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="h-8 w-8 flex items-center justify-center rounded-lg bg-[#f4f7fc] text-[#6b7280] hover:text-primary transition-colors" onClick={() => setContactDraft({ id: c._id, name: c.name, relation: c.relation, phone: c.phone })}><PencilLine className="h-4 w-4" /></button>
                    <button className="h-8 w-8 flex items-center justify-center rounded-lg bg-[#fff1f2] text-[#e11d48] hover:text-red-700 transition-colors" onClick={() => removeContact(c._id)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Dark Section: Security */}
      <div className="card-dark relative overflow-hidden">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Settings className="h-5 w-5 text-primary" /> Security</h2>
        
        <div className="grid gap-4 sm:grid-cols-2 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Current Password</label>
            <input className="input-field-dark" type="password" value={passwordDraft.currentPassword} onChange={(e) => setPasswordDraft((p) => ({ ...p, currentPassword: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">New Password</label>
            <input className="input-field-dark" type="password" value={passwordDraft.newPassword} onChange={(e) => setPasswordDraft((p) => ({ ...p, newPassword: e.target.value }))} />
          </div>
        </div>
        <button className="btn-secondary !px-6 !py-3 shadow-neumorphic-dark !bg-[#2a2d43] border-transparent hover:border-primary/50 text-white w-full sm:w-auto" onClick={onChangePassword} disabled={pwSaving || !passwordDraft.currentPassword || !passwordDraft.newPassword}>
          {pwSaving ? "Updating..." : "Update Password"}
        </button>

        <div className="mt-8 pt-6 border-t border-red-500/30">
          <button className="text-red-400 text-xs font-bold uppercase tracking-widest hover:text-red-300 transition-colors" onClick={onDeleteAccount}>Permanently Delete Account</button>
        </div>
      </div>
    </div>
  );
}
