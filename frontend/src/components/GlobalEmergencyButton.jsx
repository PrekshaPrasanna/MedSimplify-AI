import { AlertTriangle, MapPin, Phone, X, Navigation } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getProfile } from "../api";

export default function GlobalEmergencyButton() {
  const [open, setOpen] = useState(false);
  const [strongAlert, setStrongAlert] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [selectedContactPhone, setSelectedContactPhone] = useState("");
  const [locationQuery, setLocationQuery] = useState("");

  useEffect(() => {
    async function loadContacts() {
      try {
        const data = await getProfile();
        const list = data.profile?.emergencyContacts || [];
        setContacts(list);
        if (list[0]?.phone) setSelectedContactPhone(list[0].phone);
      } catch {
        setContacts([]);
      }
    }
    loadContacts();
  }, []);

  useEffect(() => {
    function onEmergencyEvent() {
      setStrongAlert(true);
      setOpen(true);
      setTimeout(() => setStrongAlert(false), 7000);
    }
    window.addEventListener("medisimplify:emergency", onEmergencyEvent);
    return () => window.removeEventListener("medisimplify:emergency", onEmergencyEvent);
  }, []);

  async function useCurrentLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const q = `${pos.coords.latitude},${pos.coords.longitude}`;
        setLocationQuery(q);
      },
      () => {
        setLocationQuery("");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  const hospitalsLink = useMemo(() => {
    const q = locationQuery || "near me";
    return `https://www.google.com/maps/search/hospitals+${encodeURIComponent(q)}`;
  }, [locationQuery]);

  return (
    <>
      <button
        className={`fixed bottom-8 right-8 z-50 flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 shadow-neumorphic-light active:scale-95 ${
          strongAlert 
            ? "bg-accent-emergency animate-pulse-glow hover:bg-rose-500 scale-110 shadow-glow-emergency text-white" 
            : "bg-[#f4f7fc] border border-white hover:shadow-[5px_5px_15px_rgba(180,190,220,0.8),-5px_-5px_15px_rgba(255,255,255,1)] hover:-translate-y-1 text-accent-emergency"
        }`}
        onClick={() => setOpen(true)}
        aria-label="Open emergency panel"
      >
        <AlertTriangle className={`h-7 w-7 ${strongAlert ? "text-white" : "text-accent-emergency drop-shadow-sm"}`} />
      </button>

      {open && (
        <div 
          className="fixed inset-0 z-50 bg-[#d9e2f1]/80 backdrop-blur-md animate-fade-in-up" 
          onClick={() => setOpen(false)} 
        />
      )}
      {open && (
        <div className="fixed inset-x-4 bottom-4 z-50 max-h-[85vh] overflow-y-auto rounded-[32px] bg-[#f4f7fc] border border-white shadow-neumorphic-light p-8 sm:inset-auto sm:bottom-8 sm:right-8 sm:w-[460px] animate-fade-in-up">
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-[#2a2d43] flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-accent-emergency drop-shadow-sm" />
                Emergency Hub
              </h3>
              <p className="text-sm font-semibold text-[#6b7280] mt-2">Instant Indian emergency services.</p>
            </div>
            <button className="h-10 w-10 flex items-center justify-center rounded-full bg-[#e6edf8] shadow-inner hover:bg-white text-[#2a2d43] transition-colors" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Indian Emergency Service Standard 112 */}
            <a href="tel:112" className="btn-danger w-full animate-pulse-glow text-lg py-5 shadow-glow-emergency flex justify-center items-center">
              <Phone className="h-6 w-6 mr-2" /> Call Emergency (112)
            </a>

            {contacts.length > 0 ? (
              <div className="rounded-[24px] border border-white/60 bg-white p-6 shadow-sm">
                <div className="mb-4 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">Saved Emergency Contact</div>
                <select
                  className="input-field mb-5 text-base !bg-[#f4f7fc]"
                  value={selectedContactPhone}
                  onChange={(e) => setSelectedContactPhone(e.target.value)}
                >
                  {contacts.map((c) => (
                    <option key={c._id} value={c.phone}>
                      {c.name} ({c.relation})
                    </option>
                  ))}
                </select>
                <a
                  href={`tel:${selectedContactPhone}`}
                  className="btn-primary w-full border border-primary/30 text-white shadow-glow-primary flex justify-center items-center"
                >
                  <Phone className="h-5 w-5 mr-2" /> Call Contact
                </a>
              </div>
            ) : (
              <div className="rounded-[24px] border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-600 shadow-inner">
                No emergency contacts saved. Add family/friends in your Profile for one-tap calling.
              </div>
            )}

            <div className="rounded-[24px] border border-white/60 bg-white p-6 shadow-sm">
              <div className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-3">Nearest Hospitals</div>
              <p className="text-sm font-semibold text-[#4b5563] mb-5 leading-relaxed">
                Quickly locate nearby medical centers and get Google Maps directions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="btn-secondary flex-1 px-4 py-4" onClick={useCurrentLocation}>
                  <MapPin className="h-5 w-5" /> Locate Me
                </button>
                <a href={hospitalsLink} target="_blank" rel="noreferrer" className="btn-primary flex-1 px-4 py-4 !bg-[#10b981] hover:!bg-[#059669] shadow-[0_10px_20px_rgba(16,185,129,0.3)]">
                  <Navigation className="h-5 w-5" /> Directions
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
