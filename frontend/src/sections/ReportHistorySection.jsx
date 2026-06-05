import { useEffect, useState } from "react";
import { fetchReportHistory } from "../api";
import LoadingCard from "../components/LoadingCard";
import { History, RefreshCw, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function ReportHistorySection() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);

  async function loadHistory() {
    setLoading(true);
    try {
      const data = await fetchReportHistory();
      setReports(data.reports || []);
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
          <h3 className="text-2xl font-bold">{t("reports.historyTitle")}</h3>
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
      
      {!loading && reports.length === 0 && (
        <div className="text-center p-10 border-2 border-dashed border-[#b4bedc] rounded-2xl bg-white/50">
          <p className="text-[#6b7280] font-medium">{t("reports.noHistory")}</p>
        </div>
      )}
      
      {!loading &&
        reports.slice(0, 5).map((item) => (
          <div
            key={item.id}
            className="card-light mb-4 relative group"
          >
            <div className="flex justify-between items-start mb-6">
              <h4 className="text-xl font-bold tracking-tight text-[#2a2d43]">
                {`${t("reports.savedOn")} ${new Date(item.createdAt).toLocaleDateString('en-IN', {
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
                  if (confirm("Delete this report scan?")) {
                    const { deleteReportHistory } = await import("../api");
                    await deleteReportHistory(item.id);
                    loadHistory();
                  }
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-full"
                title="Delete Report"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4">
              <h5 className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">{t("reports.keySummary")}</h5>
              <p className="font-semibold text-[#2a2d43] text-base">{item.shortSummary}</p>
            </div>
            
            <div className="mb-4 pt-4 border-t border-[#e6edf8]">
              <h5 className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest mb-2">{t("reports.detailedExplanation")}</h5>
              <p className="text-[#4b5563] text-sm leading-relaxed">{item.simplifiedExplanation}</p>
            </div>
            
            {item.warnings?.length > 0 && (
              <div className="mt-5 p-4 rounded-xl border border-[#fecdd3] bg-[#fff1f2] shadow-sm">
                <h5 className="text-[10px] font-bold text-[#e11d48] uppercase tracking-widest mb-3">{t("reports.criticalWarnings")}</h5>
                <ul className="space-y-2">
                  {item.warnings.map((w, i) => (
                    <li key={i} className="flex items-start gap-3 text-[#9f1239] text-sm font-medium">
                      <span className="text-[#e11d48] mt-0.5 text-lg leading-none">•</span> {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
