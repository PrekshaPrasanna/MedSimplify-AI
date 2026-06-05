import { motion } from "framer-motion";
import { Activity, ShieldCheck, HeartPulse, Layers, LogIn, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-main relative overflow-hidden font-sans selection:bg-primary/30 selection:text-primary-dark">
      
      {/* Soft Ambient Neumorphic Background */}
      <div className="absolute top-[-10%] left-[10%] w-[600px] h-[600px] rounded-full bg-white/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-[#3e4462]/10 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col min-h-screen">
        
        {/* Navigation */}
        <nav className="flex items-center justify-between py-8">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-[16px] bg-[#f4f7fc] shadow-neumorphic-light flex items-center justify-center border border-white relative">
              <div className="absolute inset-0 bg-primary/20 rounded-[16px] blur-[10px] animate-pulse-glow"></div>
              <Activity className="h-6 w-6 text-primary drop-shadow-[0_0_10px_rgba(0,240,255,0.8)] relative z-10" />
            </div>
            <span className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500 drop-shadow-sm">
              Med<span className="text-[#2a2d43]">Simplify</span>
            </span>
          </div>
          <div className="flex gap-4 items-center">
            <Link to="/auth?mode=login" className="flex items-center gap-2 px-8 py-3 rounded-full bg-white/50 hover:bg-white border border-white/60 text-sm font-bold text-[#2a2d43] transition-all backdrop-blur-md shadow-sm">
              <LogIn className="h-4 w-4" /> Sign In
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center text-center pt-4 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center max-w-4xl"
          >
            {/* Center Floating Core */}
            <div className="mb-10 relative">
               <div className="absolute inset-0 bg-primary/30 rounded-full blur-[50px] animate-pulse-glow"></div>
               <div className="relative h-40 w-40 rounded-[48px] bg-[#f4f7fc] shadow-neumorphic-light border border-white flex items-center justify-center z-10 transform rotate-[15deg] hover:rotate-0 transition-transform duration-700">
                  <Activity className="h-20 w-20 text-primary drop-shadow-[0_0_20px_rgba(0,240,255,0.6)]" />
               </div>
            </div>
            
            <div className="inline-flex items-center gap-2 rounded-full bg-white/40 border border-white/60 px-5 py-2 text-[10px] font-bold text-[#2a2d43] mb-8 shadow-sm uppercase tracking-[0.2em] backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-primary" /> Premium AI Health Engine
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold text-[#2a2d43] mb-6 leading-[1.1] tracking-tight drop-shadow-sm">
              Medical Data, <br />
              <span className="text-white drop-shadow-md">
                Beautifully Clear.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-[#3e4462] mb-12 leading-relaxed font-semibold max-w-2xl drop-shadow-sm">
              Decode complex prescriptions. Translate dense medical reports into simple English. Access Indian emergency protocols instantly with one beautiful interface.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link to="/auth?mode=signup" className="flex items-center justify-center gap-2 w-full sm:w-auto px-10 py-5 rounded-full bg-primary text-[#0f111a] font-bold text-base hover:scale-105 transition-all shadow-[0_10px_30px_rgba(0,240,255,0.4)]">
                Get Started <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Floating Feature Panels */}
        <div className="pb-24">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                title: "Prescription Scan",
                desc: "Extract medications instantly with exact dosages.",
                icon: <Layers className="h-8 w-8 text-primary" />,
                delay: 0.2
              },
              {
                title: "Report AI",
                desc: "Turn dense clinical jargon into simple summaries.",
                icon: <Activity className="h-8 w-8 text-[#3e4462]" />,
                delay: 0.4
              },
              {
                title: "Emergency 112",
                desc: "Direct integration with Indian emergency contacts.",
                icon: <HeartPulse className="h-8 w-8 text-accent-emergency" />,
                delay: 0.6
              }
            ].map((feat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: feat.delay, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="card-light flex flex-col items-center text-center group hover:-translate-y-2 transition-transform duration-500"
              >
                <div className="mb-6 h-20 w-20 rounded-full bg-[#e6edf8] flex items-center justify-center shadow-inner group-hover:bg-white transition-colors duration-500">
                  {feat.icon}
                </div>
                <h3 className="text-[#2a2d43] font-bold text-xl mb-3">{feat.title}</h3>
                <p className="text-[#6b7280] text-sm leading-relaxed font-semibold">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
        
      </div>
    </main>
  );
}
