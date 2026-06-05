import { Volume2, WandSparkles, FileText, Download, UploadCloud, Mic, ScanText, FileDown } from "lucide-react";
import { useState } from "react";
import { simplifyReport } from "../api";
import LoadingCard from "../components/LoadingCard";
import { useSpeechTools } from "../hooks/useSpeechTools";
import ReportHistorySection from "../sections/ReportHistorySection";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function ReportPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState("");
  const [eli10, setEli10] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isHovering, setIsHovering] = useState(false);
  const { speak, hasRecognition, isListening, startListening } = useSpeechTools();

  async function process(file) {
    if (!file && !reportText.trim()) {
      setError("Enter report text or upload a file.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      setResult(await simplifyReport({ file, text: reportText, eli10 }));
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadSummary() {
    if (!result) return;
    const blob = new Blob([result.shortSummary], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "medisimplify-summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadPDF() {
    window.print();
  }

  return (
    <div className="space-y-8 animate-fade-in-up report-container">
      
      {/* Dynamic Header */}
      <div className="text-center pt-2 mb-2 print:hidden">
        <h2 className="text-3xl font-black text-[#2a2d43] mb-2 tracking-tight">{t("reports.title")}</h2>
        <p className="text-sm font-semibold text-[#6b7280]">{t("reports.subtitle")}</p>
      </div>

      {/* High-Tech Input Zone */}
      <div className="relative group mx-auto max-w-2xl print:hidden">
        <div className={`absolute inset-0 bg-primary/20 rounded-[40px] blur-[30px] transition-all duration-700 ${isHovering ? 'opacity-100 scale-105' : 'opacity-60 scale-100'}`}></div>
        
        <div 
          className="relative w-full rounded-[40px] bg-white/50 backdrop-blur-xl border-2 border-dashed border-primary/30 p-8 transition-all duration-500 hover:border-primary hover:bg-white/80 shadow-neumorphic-light overflow-hidden flex flex-col"
          onDragEnter={() => setIsHovering(true)}
          onDragLeave={() => setIsHovering(false)}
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
                  <ScanText className={`h-6 w-6 transition-colors duration-500 ${isHovering ? 'text-white' : 'text-primary'}`} />
                </div>
                <h3 className="text-[#2a2d43] font-black text-xl">Input Medical Data</h3>
              </div>
              
              <div className="flex items-center gap-3 bg-[#f4f7fc] border border-white px-4 py-2 rounded-full shadow-inner">
                <span className="text-[10px] font-bold text-[#6b7280] tracking-widest uppercase">{t("reports.ultraSimplified")}</span>
                <button 
                  type="button" 
                  className="toggle-switch" 
                  data-state={eli10 ? "checked" : "unchecked"} 
                  onClick={() => setEli10(!eli10)}
                >
                  <span className="toggle-thumb" />
                </button>
              </div>
            </div>
            
            <textarea
              className="w-full rounded-[24px] bg-[#f4f7fc] shadow-inner px-6 py-5 text-sm text-[#2a2d43] outline-none transition-all duration-300 placeholder:text-slate-400 border border-white focus:ring-2 focus:ring-primary/40 focus:bg-white min-h-[140px] resize-none mb-6 font-medium"
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Paste clinical notes, MRI results, or blood test data here..."
            />
            
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <label className="flex-1 flex justify-center items-center gap-2 rounded-full bg-white border border-white/60 px-6 py-4 text-sm font-bold text-[#2a2d43] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 active:translate-y-0 active:scale-95 shadow-sm cursor-pointer group/btn">
                <UploadCloud className="h-5 w-5 text-slate-400 group-hover/btn:text-primary transition-colors" />
                <span className="uppercase tracking-wider">Upload File</span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  className="hidden"
                  onChange={(e) => process(e.target.files?.[0])}
                />
              </label>

              {hasRecognition && (
                <button
                  className={`flex-1 flex justify-center items-center gap-2 rounded-full px-6 py-4 text-sm font-bold transition-all duration-300 shadow-sm border border-white/60 hover:-translate-y-1 active:translate-y-0 active:scale-95 ${isListening ? 'border-primary shadow-glow-primary text-primary bg-white' : 'bg-white text-[#2a2d43] hover:border-primary/30'}`}
                  onClick={() => startListening(setReportText)}
                >
                  <Mic className={`h-5 w-5 ${isListening ? "text-primary animate-pulse" : "text-slate-400"}`} />
                  <span className="uppercase tracking-wider">{isListening ? "Listening..." : "Dictate"}</span>
                </button>
              )}
            </div>
            
            <button className="w-full inline-flex items-center justify-center gap-2 rounded-full px-8 py-5 text-sm font-black text-[#0f111a] transition-all duration-300 hover:-translate-y-1 active:translate-y-0 active:scale-95 bg-primary shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:shadow-[0_0_40px_rgba(0,240,255,0.6)] uppercase tracking-widest" onClick={() => process(null)}>
              <WandSparkles className="h-5 w-5" /> {t("reports.analyzing").replace("...", "")}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-[24px] border border-red-200 bg-red-50 p-5 text-center text-sm font-bold text-red-600 shadow-inner max-w-2xl mx-auto print:hidden">
          {error}
        </div>
      )}

      {loading && (
        <div className="max-w-2xl mx-auto print:hidden">
          <LoadingCard label="AI Analyzing Medical Jargon..." />
        </div>
      )}
      
      {result && (
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 printable-area"
        >
          <div className="flex justify-between items-center mb-8">
            <h4 className="text-[#2a2d43] font-black text-2xl tracking-tight">{t("reports.results")}</h4>
            <div className="h-10 w-10 rounded-full bg-[#f4f7fc] shadow-inner flex items-center justify-center border border-white">
              <FileText className="h-5 w-5 text-primary" />
            </div>
          </div>
          
          <div className="grid gap-6">
            <div className="card-light !p-8 border border-white hover:border-primary/30 group transition-all duration-300">
              <h5 className="text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-primary shadow-glow-primary"></div> {t("reports.detailedExplanation")}
              </h5>
              <p className={`text-[#2a2d43] text-sm leading-relaxed font-semibold transition-all`}>{result.simplifiedExplanation}</p>
              <button className="mt-6 text-primary font-bold text-[10px] flex items-center gap-1 hover:text-[#00b8cc] transition-colors uppercase tracking-widest bg-[#f4f7fc] px-4 py-2 rounded-full shadow-inner border border-white print:hidden" onClick={() => speak(result.simplifiedExplanation)}>
                <Volume2 className="h-4 w-4" /> Play Audio
              </button>
            </div>
            
            <div className="card-light !p-8 border border-white hover:border-primary/30 transition-all duration-300">
              <h5 className="text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]"></div> {t("reports.keySummary")}
              </h5>
              <p className={`text-[#4b5563] text-sm leading-relaxed font-medium transition-all`}>{result.shortSummary}</p>
              
              <div className="flex gap-4 mt-6 print:hidden">
                <button className="text-[#3e4462] font-bold text-[10px] flex items-center gap-1 hover:text-[#2a2d43] transition-colors uppercase tracking-widest bg-[#f4f7fc] px-4 py-2 rounded-full shadow-inner border border-white" onClick={downloadSummary}>
                  <Download className="h-4 w-4" /> Download TXT
                </button>
                <button className="text-[#0f111a] font-bold text-[10px] flex items-center gap-1 hover:text-[#000] transition-colors uppercase tracking-widest bg-primary px-4 py-2 rounded-full shadow-[0_0_15px_rgba(0,240,255,0.4)] border border-primary/20" onClick={downloadPDF}>
                  <FileDown className="h-4 w-4" /> Save as PDF
                </button>
              </div>
            </div>

            {result.extractedValues?.length > 0 && (
              <div className="card-light !p-8 border border-white hover:border-primary/30 transition-all duration-300 overflow-x-auto">
                <h5 className="text-[#6b7280] text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div> {t("reports.detailedMetrics")}
                </h5>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e6edf8]">
                      <th className="py-3 text-xs font-bold text-[#6b7280] uppercase tracking-widest">{t("reports.testName")}</th>
                      <th className="py-3 text-xs font-bold text-[#6b7280] uppercase tracking-widest">{t("reports.value")}</th>
                      <th className="py-3 text-xs font-bold text-[#6b7280] uppercase tracking-widest">{t("reports.range")}</th>
                      <th className="py-3 text-xs font-bold text-[#6b7280] uppercase tracking-widest">{t("reports.status")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.extractedValues.map((val, idx) => (
                      <tr key={idx} className="border-b border-[#f4f7fc] last:border-0 hover:bg-[#f4f7fc]/50 transition-colors">
                        <td className="py-4 text-sm font-bold text-[#2a2d43]">{val.testName}</td>
                        <td className="py-4 text-sm font-bold text-[#2a2d43]">{val.value} <span className="text-[10px] text-[#6b7280] uppercase">{val.unit}</span></td>
                        <td className="py-4 text-xs font-semibold text-[#6b7280]">
                          {val.referenceRange ? `${val.referenceRange.min} - ${val.referenceRange.max}` : "N/A"}
                        </td>
                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                            val.flag?.toLowerCase() === 'high' ? 'bg-red-100 text-red-600' :
                            val.flag?.toLowerCase() === 'low' ? 'bg-orange-100 text-orange-600' :
                            'bg-green-100 text-green-600'
                          }`}>
                            {val.flag || "Normal"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {result.warnings?.length > 0 && (
              <div className="card-light !p-8 border border-red-200 !bg-red-50/50 hover:border-red-400 transition-all duration-300">
                <h5 className="text-[#e11d48] text-[10px] font-bold uppercase tracking-widest mb-5 flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  {t("reports.criticalWarnings")}
                </h5>
                <ul className="space-y-4">
                  {result.warnings.map((w, i) => (
                    <li key={i} className="flex items-start gap-3 bg-white p-4 rounded-2xl shadow-sm border border-red-100">
                      <span className="text-[#e11d48] mt-0.5 font-bold">•</span>
                      <span className="text-[#9f1239] text-sm font-semibold">{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      )}
      
      <div className="pt-12">
        <ReportHistorySection />
      </div>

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
