import { useState } from "react";
import { analyzePrescription, addReminder } from "../api";
import { Stethoscope, UploadCloud, Clock, Pill, ScanLine, FileCheck2, Info, AlertCircle, BellPlus } from "lucide-react";
import LoadingCard from "../components/LoadingCard";
import PrescriptionHistorySection from "../sections/PrescriptionHistorySection";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function PrescriptionPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isHovering, setIsHovering] = useState(false);
  const [reminderState, setReminderState] = useState({});

  async function onFile(file) {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      setResult(await analyzePrescription(file));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSetReminder(m, idx) {
    const timesToAsk = m.timesPerDay && !isNaN(m.timesPerDay) ? Number(m.timesPerDay) : 1;
    let addedCount = 0;

    for (let i = 0; i < timesToAsk; i++) {
      const promptText = timesToAsk > 1 
        ? `Enter time ${i + 1} of ${timesToAsk} to take ${m.name} (e.g. 08:00 AM)` 
        : `Enter time to take ${m.name} (e.g. 08:00 AM)`;
        
      const time = prompt(promptText);
      if (!time) break; // If user cancels, stop asking
      
      try {
        await addReminder({ medicineName: m.name, dosage: m.dosage, time, frequency: m.timings || "Daily" });
        addedCount++;
      } catch (e) {
        alert(`Failed to set reminder ${i + 1}`);
      }
    }

    if (addedCount > 0) {
      setReminderState(prev => ({ ...prev, [idx]: true }));
    }
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Dynamic Header */}
      <div className="text-center pt-2">
        <h2 className="text-3xl font-black text-[#2a2d43] mb-2 tracking-tight">{t("prescriptions.title")}</h2>
        <p className="text-sm font-semibold text-[#6b7280]">{t("prescriptions.subtitle")}</p>
      </div>

      {/* High-Tech Upload Scanner Zone */}
      <div className="relative group mx-auto max-w-xl">
        <div className={`absolute inset-0 bg-primary/20 rounded-[40px] blur-[30px] transition-all duration-700 ${isHovering ? 'opacity-100 scale-105' : 'opacity-60 scale-100'}`}></div>
        
        <label 
          className="relative block w-full rounded-[40px] bg-white/50 backdrop-blur-xl border-2 border-dashed border-primary/30 p-12 cursor-pointer text-center transition-all duration-500 hover:border-primary hover:bg-white/80 shadow-neumorphic-light overflow-hidden"
          onDragEnter={() => setIsHovering(true)}
          onDragLeave={() => setIsHovering(false)}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {/* Scanning Animation Line */}
          {isHovering && (
            <div className="absolute left-0 top-0 w-full h-[2px] bg-primary shadow-[0_0_15px_rgba(0,240,255,1)] animate-[scan_2s_ease-in-out_infinite]"></div>
          )}

          <div className="relative z-10 flex flex-col items-center">
            <div className={`h-24 w-24 rounded-full flex items-center justify-center mb-6 transition-colors duration-500 ${isHovering ? 'bg-primary shadow-[0_0_30px_rgba(0,240,255,0.6)]' : 'bg-[#e6edf8] shadow-inner'}`}>
              <ScanLine className={`h-12 w-12 transition-colors duration-500 ${isHovering ? 'text-white' : 'text-primary'}`} />
            </div>
            
            <h3 className="text-[#2a2d43] font-black text-2xl mb-2">{t("prescriptions.dropHere")}</h3>
            <p className="text-[#6b7280] text-sm font-semibold mb-6">{t("prescriptions.supports")}</p>
            
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#f4f7fc] border border-white shadow-sm text-primary font-bold text-sm hover:shadow-md transition-shadow">
              <UploadCloud className="h-4 w-4" /> {t("prescriptions.browse")}
            </div>
          </div>
          
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
      </div>
      
      {error && (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-5 text-center text-sm font-bold text-red-600 shadow-inner max-w-xl mx-auto">
          {error}
        </div>
      )}
      
      {loading && (
        <div className="max-w-xl mx-auto">
          <LoadingCard label="AI Scanning Document..." />
        </div>
      )}
      
      {/* Fabulous Results Grid */}
      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center border border-green-200 shadow-sm">
                <FileCheck2 className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="text-[#2a2d43] font-black text-2xl tracking-tight">{t("prescriptions.extracted")}</h4>
            </div>
            <span className="bg-[#2a2d43] text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest shadow-neumorphic-dark">
              {result.medicines.length} Found
            </span>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {result.medicines.map((m, index) => (
              <motion.div
                key={`${m.name}-${m.dosage}-${index}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="card-light !p-6 border border-white hover:border-primary/30 group transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-full bg-[#f4f7fc] shadow-inner flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Pill className="h-6 w-6" />
                    </div>
                    <div>
                      <h5 className="font-black text-xl leading-tight mb-1 text-[#2a2d43]">
                        {m.name}
                      </h5>
                      {m.dosage && (
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <div className="inline-flex items-center gap-1 text-[#6b7280] font-bold text-xs uppercase tracking-widest bg-white px-3 py-1 rounded-md shadow-sm border border-[#e6edf8]">
                            <Clock className="h-3 w-3 text-primary" /> {m.dosage}
                          </div>
                          {m.timings && (
                            <div className="inline-flex items-center gap-1 text-[#6b7280] font-bold text-xs uppercase tracking-widest bg-white px-3 py-1 rounded-md shadow-sm border border-[#e6edf8]">
                              {m.timings} {m.timesPerDay ? `(${m.timesPerDay}x/day)` : ''}
                            </div>
                          )}
                          {m.instructions && (
                            <div className="inline-flex items-center gap-1 text-[#00b8cc] font-bold text-xs uppercase tracking-widest bg-[#e6fcfd] px-3 py-1 rounded-md shadow-sm border border-[#b2f0f5]">
                              {m.instructions}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleSetReminder(m, index)}
                    disabled={reminderState[index]}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm ${reminderState[index] ? 'bg-green-100 text-green-600 border border-green-200' : 'bg-primary text-[#0f111a] hover:scale-105 active:scale-95'}`}
                  >
                    <BellPlus className="h-4 w-4" /> {reminderState[index] ? t("prescriptions.reminderSet") : t("prescriptions.setReminder")}
                  </button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-[#f4f7fc] rounded-[16px] p-5 border border-[#e6edf8] shadow-inner">
                    <h6 className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-1"><Info className="h-3 w-3" /> {t("prescriptions.purpose")}</h6>
                    <p className="text-[#4b5563] text-sm font-medium leading-relaxed">{m.details?.use || m.plainLanguage}</p>
                  </div>
                  {m.details?.sideEffects && (
                    <div className="bg-red-50 rounded-[16px] p-5 border border-red-100 shadow-inner">
                      <h6 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {t("prescriptions.sideEffects")}</h6>
                      <p className="text-red-700 text-sm font-medium leading-relaxed">{m.details.sideEffects}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* History Section */}
      <div className="pt-12">
        <PrescriptionHistorySection />
      </div>

      {/* Tailwind Animation for Scanner */}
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
