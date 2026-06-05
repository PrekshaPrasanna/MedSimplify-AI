import { AlertTriangle, PhoneCall, Search, HeartPulse, Youtube, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { fetchFirstAid, getProfile } from "../api";
import LoadingCard from "../components/LoadingCard";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

const quickKeys = ["Burns", "Cuts", "Bleeding", "Fracture", "Choking", "Heart Attack"];

export default function FirstAidSection() {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeQuick, setActiveQuick] = useState("");
  const [result, setResult] = useState(null);
  const [isHovering, setIsHovering] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [selectedContactPhone, setSelectedContactPhone] = useState("");

  const emergencyCTAVisible = Boolean(result?.warning);

  useEffect(() => {
    async function loadContacts() {
      setContactsLoading(true);
      try {
        const data = await getProfile();
        const list = data.profile?.emergencyContacts || [];
        setContacts(list);
        if (!selectedContactPhone && list[0]?.phone) {
          setSelectedContactPhone(list[0].phone);
        }
      } catch (_e) {
        // Keep first aid working even if profile fetch fails.
      } finally {
        setContactsLoading(false);
      }
    }
    loadContacts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadGuides(value = "") {
    const selectedQuery = value || query;
    if (!selectedQuery.trim()) {
      setError("Type an emergency query.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await fetchFirstAid(selectedQuery);
      setResult(data);
      if (data?.warning) {
        window.dispatchEvent(new CustomEvent("medisimplify:emergency"));
      }
    } catch (e) {
      setError("Could not fetch first aid guidance.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in-up" id="first-aid">
      
      {/* Dynamic Header */}
      <div className="text-center pt-2 mb-2">
        <h2 className="text-3xl font-black text-[#2a2d43] mb-2 tracking-tight">{t("firstAid.title")}</h2>
        <p className="text-sm font-semibold text-[#6b7280]">Search for immediate medical protocols or use the quick-action keys.</p>
      </div>

      {/* High-Tech Search Zone */}
      <div className="relative group mx-auto max-w-2xl">
        <div className={`absolute inset-0 bg-primary/20 rounded-[40px] blur-[30px] transition-all duration-700 ${isHovering ? 'opacity-100 scale-105' : 'opacity-60 scale-100'}`}></div>
        
        <div 
          className="relative w-full rounded-[40px] bg-white/50 backdrop-blur-xl border-2 border-dashed border-primary/30 p-8 transition-all duration-500 hover:border-primary hover:bg-white/80 shadow-neumorphic-light overflow-hidden flex flex-col"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Scanning Animation Line */}
          {isHovering && (
            <div className="absolute left-0 top-0 w-full h-[2px] bg-primary shadow-[0_0_15px_rgba(0,240,255,1)] animate-[scan_2s_ease-in-out_infinite] z-0"></div>
          )}

          <div className="relative z-10 flex flex-col w-full h-full">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors duration-500 ${isHovering ? 'bg-primary shadow-[0_0_20px_rgba(0,240,255,0.6)]' : 'bg-[#e6edf8] shadow-inner'}`}>
                  <Zap className={`h-6 w-6 transition-colors duration-500 ${isHovering ? 'text-white' : 'text-primary'}`} />
                </div>
                <h3 className="text-[#2a2d43] font-black text-xl">Emergency Query</h3>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {quickKeys.map((key) => (
                <button
                  key={key}
                  className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 border ${
                    activeQuick === key 
                      ? "bg-primary text-[#0f111a] border-primary shadow-[0_0_15px_rgba(0,240,255,0.4)]" 
                      : "bg-white text-[#6b7280] border-white/60 hover:border-primary/50 shadow-sm"
                  }`}
                  onClick={() => {
                    setActiveQuick(key);
                    setQuery(key);
                    loadGuides(key);
                  }}
                >
                  {key}
                </button>
              ))}
            </div>

            <div className="relative mb-6">
              <Search className={`pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${isHovering ? 'text-primary' : 'text-slate-400'}`} />
              <input
                className="w-full rounded-[24px] bg-[#f4f7fc] shadow-inner pl-14 pr-6 py-5 text-sm text-[#2a2d43] outline-none transition-all duration-300 placeholder:text-slate-400 border border-white focus:ring-2 focus:ring-primary/40 focus:bg-white font-medium"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveQuick("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") loadGuides(query);
                }}
                placeholder={t("firstAid.searchPlaceholder")}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full px-8 py-5 text-sm font-black text-[#0f111a] transition-all duration-300 hover:-translate-y-1 active:translate-y-0 active:scale-95 bg-primary shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:shadow-[0_0_40px_rgba(0,240,255,0.6)] uppercase tracking-widest"
                onClick={() => loadGuides(query)}
                disabled={loading}
              >
                {t("firstAid.getGuidance")}
              </button>
              <a href="tel:112" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full px-8 py-5 text-sm font-black text-white transition-all duration-300 hover:-translate-y-1 active:translate-y-0 active:scale-95 bg-accent-emergency shadow-[0_0_30px_rgba(244,63,94,0.4)] hover:shadow-[0_0_40px_rgba(244,63,94,0.6)] uppercase tracking-widest">
                <PhoneCall className="h-5 w-5" /> Dial 112
              </a>
            </div>
          </div>
        </div>
      </div>
      
      {error && (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-5 text-center text-sm font-bold text-red-600 shadow-inner max-w-2xl mx-auto">
          {error}
        </div>
      )}

      {loading && (
        <div className="max-w-2xl mx-auto">
          <LoadingCard label="Fetching Protocol..." />
        </div>
      )}
      
      {!loading && result && (
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12"
        >
          
          {emergencyCTAVisible && (
            <div className="card-light !p-8 border-2 border-red-500/50 !bg-red-50/80 mb-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity"><AlertTriangle className="h-48 w-48 text-red-500"/></div>
              <div className="relative z-10 flex flex-col gap-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center shadow-inner">
                    <AlertTriangle className="h-6 w-6 text-red-600 animate-pulse" />
                  </div>
                  <span className="font-black text-red-600 text-2xl tracking-tight">{result.warning}</span>
                </div>
                
                {contacts?.length > 0 ? (
                  <div className="flex flex-col gap-4 w-full bg-white p-6 rounded-[24px] shadow-sm border border-red-100">
                    <label className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">Contact Family Member</label>
                    <select
                      className="w-full rounded-[24px] bg-[#f4f7fc] shadow-inner px-6 py-4 text-base font-bold text-[#2a2d43] outline-none border border-white focus:ring-2 focus:ring-red-400"
                      value={selectedContactPhone}
                      onChange={(e) => setSelectedContactPhone(e.target.value)}
                    >
                      {contacts.map((c) => (
                        <option key={c._id} value={c.phone}>
                          {c.name} ({c.relation})
                        </option>
                      ))}
                    </select>
                    <a href={`tel:${selectedContactPhone}`} className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-5 text-sm font-black text-white transition-all duration-300 hover:-translate-y-1 active:translate-y-0 active:scale-95 bg-accent-emergency shadow-[0_0_30px_rgba(244,63,94,0.4)] hover:shadow-[0_0_40px_rgba(244,63,94,0.6)] uppercase tracking-widest w-full">
                      <PhoneCall className="h-5 w-5" /> Call Contact
                    </a>
                  </div>
                ) : (
                  <a href="tel:112" className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-5 text-sm font-black text-white transition-all duration-300 hover:-translate-y-1 active:translate-y-0 active:scale-95 bg-accent-emergency shadow-[0_0_30px_rgba(244,63,94,0.4)] hover:shadow-[0_0_40px_rgba(244,63,94,0.6)] uppercase tracking-widest w-full">
                    <PhoneCall className="h-5 w-5" /> Call 112
                  </a>
                )}
              </div>
            </div>
          )}
          
          <div className="card-light relative z-20 border-t-4 border-t-primary">
            <h4 className="text-[#2a2d43] font-black text-3xl mb-8 tracking-tight">{result.title}</h4>
            
            <div className="mb-8">
              <h5 className="text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]"></div> Action Steps
              </h5>
              <div className="space-y-4">
                {result.steps?.map((step, i) => (
                  <div key={i} className="flex gap-5 p-5 rounded-[24px] bg-[#f4f7fc] border border-white shadow-inner">
                    <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-white text-[#2a2d43] text-base font-black shadow-sm">
                      {i + 1}
                    </div>
                    <span className="text-[#2a2d43] font-semibold leading-relaxed pt-2">{step}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 pt-8 border-t border-[#e6edf8]">
              <div className="rounded-[32px] border border-[#bbf7d0] bg-[#f0fdf4] p-8 shadow-sm">
                <p className="font-black text-[#166534] mb-6 flex items-center gap-3 text-xl tracking-tight">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#22c55e] text-white text-sm shadow-sm">✓</span> {t("firstAid.dos")}
                </p>
                <ul className="space-y-5">
                  {result.dos?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#166534] text-sm font-bold">
                      <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#166534]"></span> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[32px] border border-[#fecdd3] bg-[#fff1f2] p-8 shadow-sm">
                <p className="font-black text-[#9f1239] mb-6 flex items-center gap-3 text-xl tracking-tight">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#e11d48] text-white text-sm shadow-sm">✕</span> {t("firstAid.donts")}
                </p>
                <ul className="space-y-5">
                  {result.donts?.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#9f1239] text-sm font-bold">
                      <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#9f1239]"></span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* YouTube Links */}
            <div className="mt-8 pt-8 border-t border-[#e6edf8]">
               <a 
                 href={`https://www.youtube.com/results?search_query=first+aid+for+${encodeURIComponent(result.title)}`} 
                 target="_blank" 
                 rel="noreferrer"
                 className="flex items-center justify-center gap-3 w-full bg-[#ff0000] text-white font-black text-base py-5 px-6 rounded-full hover:bg-[#cc0000] hover:-translate-y-1 active:scale-95 transition-all shadow-[0_10px_30px_rgba(255,0,0,0.3)] uppercase tracking-wider"
               >
                 <Youtube className="h-6 w-6" /> Watch Video Guide
               </a>
            </div>
          </div>
        </motion.div>
      )}

      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}
