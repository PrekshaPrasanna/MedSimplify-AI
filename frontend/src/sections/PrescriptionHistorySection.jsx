import { useEffect, useState } from "react";
import { fetchPrescriptionHistory } from "../api";
import LoadingCard from "../components/LoadingCard";
import { History, RefreshCw, Pill, Clock, Trash2, Info, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function PrescriptionHistorySection() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  async function loadHistory() {
    setLoading(true);
    try {
      const data = await fetchPrescriptionHistory();
      setHistory(data.history || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between pb-4 border-b border-[#e6edf8]">
        <div className="flex items-center gap-2 text-[#2a2d43]">
          <History className="h-6 w-6 text-primary" />
          <h3 className="text-2xl font-bold">{t("prescriptions.historyTitle")}</h3>
        </div>
        <button 
          className="btn-secondary !px-4 !py-2 !bg-white border-transparent shadow-neumorphic-light text-[#2a2d43] hover:text-primary flex items-center gap-2" 
          onClick={loadHistory}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> 
          {t("prescriptions.refresh")}
        </button>
      </div>
      
      {loading && <LoadingCard label="Loading history..." />}
      
      {!loading && history.length === 0 && (
        <div className="text-center p-10 border-2 border-dashed border-[#b4bedc] rounded-2xl bg-white/50">
          <p className="text-[#6b7280] font-medium">{t("prescriptions.noHistory")}</p>
        </div>
      )}
      
      {!loading &&
        history.slice(0, 5).map((item) => (
          <div
            key={item._id}
            className="card-light mb-4 relative group"
          >
            <div className="flex justify-between items-start mb-6">
              <h4 className="text-xl font-bold tracking-tight text-[#2a2d43]">
                {`${t("prescriptions.scannedOn")} ${new Date(item.createdAt).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })} at ${new Date(item.createdAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}`}
              </h4>
              <button 
                onClick={async () => {
                  if (confirm("Delete this prescription scan?")) {
                    const { deletePrescriptionHistory } = await import("../api");
                    await deletePrescriptionHistory(item._id);
                    loadHistory();
                  }
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-full"
                title="Delete Prescription"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {item.medicines?.map((m, idx) => (
                <div key={idx} className="bg-white p-5 rounded-[20px] shadow-sm border border-[#e6edf8] hover:border-primary/30 transition-colors duration-300">
                  <div className="flex items-center gap-4 mb-5">
                    <div className="h-12 w-12 rounded-full bg-[#f4f7fc] shadow-inner flex items-center justify-center text-primary shrink-0">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div>
                      <h5 className="font-black text-lg text-[#2a2d43] leading-tight mb-1">{m.name}</h5>
                      <div className="flex flex-wrap items-center gap-2">
                        {m.dosage && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">
                            <Clock className="h-3 w-3 text-primary" /> {m.dosage}
                          </span>
                        )}
                        {m.timings && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6b7280] uppercase tracking-widest before:content-['•'] before:mr-1 before:text-[#b4bedc]">
                            {m.timings} {m.timesPerDay ? `(${m.timesPerDay}x/day)` : ''}
                          </span>
                        )}
                        {m.instructions && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00b8cc] uppercase tracking-widest bg-[#e6fcfd] px-2 py-0.5 rounded-md border border-[#b2f0f5] ml-1">
                            {m.instructions}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-[#f4f7fc] rounded-[16px] p-4 border border-[#e6edf8] shadow-inner">
                      <h6 className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2 flex items-center gap-1"><Info className="h-3 w-3" /> {t("prescriptions.purpose")}</h6>
                      <p className="text-[#4b5563] text-sm font-medium leading-relaxed">{m.details?.use || m.plainLanguage}</p>
                    </div>
                    {m.details?.sideEffects && (
                      <div className="bg-red-50 rounded-[16px] p-4 border border-red-100 shadow-inner">
                        <h6 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-2 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {t("prescriptions.sideEffects")}</h6>
                        <p className="text-red-700 text-sm font-medium leading-relaxed">{m.details.sideEffects}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
