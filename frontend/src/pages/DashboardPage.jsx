import { useEffect, useState } from "react";
import { Activity, Bell, BellOff, Calendar, TrendingUp, AlertTriangle, FileText, Pill, Edit2, Trash2 } from "lucide-react";
import { getDashboard } from "../api";
import LoadingCard from "../components/LoadingCard";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function DashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        const res = await getDashboard();
        setData(res);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  if (loading) return <div className="pt-20"><LoadingCard label="Loading Health Data..." /></div>;
  if (!data) return <div className="text-center pt-20 text-slate-400 font-bold">Failed to load dashboard.</div>;

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="h-8 w-8 text-primary" />
        <h2 className="text-3xl font-black text-[#2a2d43] tracking-tight">{t("dashboard.healthOverview")}</h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: t("dashboard.totalReports"), value: data.metrics.totalReports, icon: <FileText className="h-5 w-5 text-blue-500" /> },
          { label: t("dashboard.prescriptions"), value: data.metrics.totalPrescriptions || 0, icon: <Pill className="h-5 w-5 text-indigo-500" /> },
          { label: t("dashboard.activeReminders"), value: data.metrics.activeReminders, icon: <Bell className="h-5 w-5 text-yellow-500" /> },
          { label: t("dashboard.detectedRisks"), value: data.metrics.totalWarnings, icon: <AlertTriangle className="h-5 w-5 text-red-500" /> },
          { label: t("dashboard.lastAnalysis"), value: data.metrics.latestReportDate ? new Date(data.metrics.latestReportDate).toLocaleDateString('en-IN') : "None", icon: <Calendar className="h-5 w-5 text-green-500" /> },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-light !p-6 flex flex-col gap-3"
          >
            <div className="h-10 w-10 rounded-full bg-white shadow-sm flex items-center justify-center">
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">{stat.label}</p>
              <p className="text-lg sm:text-xl font-black text-[#2a2d43] leading-none mt-1">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8 mt-8">
        <div className="card-light !p-6 flex flex-col">
          <h3 className="text-lg font-black text-[#2a2d43] mb-6 flex items-center gap-2">
            <Pill className="h-5 w-5 text-primary" /> {t("dashboard.activeReminders")}
          </h3>
          {data.activeReminders.length === 0 ? (
            <p className="text-sm font-semibold text-slate-400 bg-white/50 p-4 rounded-[16px] text-center border border-white">{t("dashboard.noReminders")}</p>
          ) : (
            <div className="space-y-4">
              {data.activeReminders.map(rem => (
                <div key={rem._id} className="bg-white p-4 rounded-[20px] shadow-sm border border-[#e6edf8] flex justify-between items-center group transition-all duration-300 hover:border-primary/30">
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-[#2a2d43]">{rem.medicineName}</h4>
                      <span className="text-[#b4bedc] text-xs">•</span>
                      <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">{rem.dosage}</p>
                      <span className="text-[#b4bedc] text-xs">•</span>
                      <p className="text-[10px] font-bold text-[#6b7280] uppercase tracking-widest">{rem.frequency}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="bg-[#2a2d43] text-primary px-4 py-2 rounded-full font-black text-sm shadow-neumorphic-dark">
                      {rem.time}
                    </div>
                    <div className="flex flex-row gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <button 
                        onClick={async () => {
                          const newTime = prompt("Enter new time:", rem.time);
                          if (newTime) {
                            const { updateReminder } = await import("../api");
                            await updateReminder(rem._id, { time: newTime });
                            const res = await getDashboard();
                            setData(res);
                          }
                        }}
                        className="p-1.5 rounded-full text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                        title="Edit Reminder"
                      >
                        <Edit2 className="h-3 w-3" />
                      </button>
                      <button 
                        onClick={async () => {
                          if (confirm("Delete this reminder?")) {
                            const { deleteReminder } = await import("../api");
                            await deleteReminder(rem._id);
                            const res = await getDashboard();
                            setData(res);
                          }
                        }}
                        className="p-1.5 rounded-full text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                        title={t("dashboard.delete")}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                      <button 
                        onClick={async () => {
                          if (confirm("Mark this reminder as missed? This will notify your emergency contacts.")) {
                            const { markReminderMissed } = await import("../api");
                            try {
                              const res = await markReminderMissed(rem._id);
                              alert(res.message || "Emergency contacts notified.");
                            } catch (e) {
                              alert(e.message || "Failed to notify contacts.");
                            }
                          }
                        }}
                        className="p-1.5 rounded-full text-orange-500 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors"
                        title="Mark Missed"
                      >
                        <BellOff className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-light !p-6 flex flex-col">
          <h3 className="text-lg font-black text-[#2a2d43] mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> {t("dashboard.recentAnalyses")}
          </h3>
          {data.recentReports.length === 0 ? (
            <p className="text-sm font-semibold text-slate-400 bg-white/50 p-4 rounded-[16px] text-center border border-white">{t("dashboard.noReports")}</p>
          ) : (
            <div className="space-y-4">
              {data.recentReports.slice(0, 3).map(rep => (
                <div key={rep._id} className="bg-white p-4 rounded-[20px] shadow-sm border border-[#e6edf8]">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-[#6b7280] uppercase tracking-widest">{new Date(rep.createdAt).toLocaleDateString('en-IN')}</span>
                    {rep.result?.warnings?.length > 0 && (
                      <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-[10px] font-black uppercase">Risks Detected</span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#2a2d43] truncate">{rep.result?.shortSummary || "Prescription Scan"}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
