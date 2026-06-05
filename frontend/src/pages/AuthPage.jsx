import { useEffect, useState } from "react";
import { forgotPassword, resetPassword } from "../api";
import { useAuth } from "../hooks/useAuth.jsx";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Activity, Mail, Lock, User, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get("mode") === "signup" ? "signup" : "login");
  const [showForgot, setShowForgot] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (user) navigate("/app/prescriptions");
  }, [user, navigate]);

  useEffect(() => {
    const pMode = searchParams.get("mode");
    if (pMode === "signup" || pMode === "login") {
      setMode(pMode);
    }
  }, [searchParams]);

  async function submit(e) {
    e.preventDefault();
    setMsg("");
    try {
      if (mode === "signup") {
        await signUp(form);
      } else {
        await signIn(form);
      }
      setIsError(false);
    } catch (error) {
      setIsError(true);
      setMsg(error.message);
    }
  }

  async function handleForgot() {
    setMsg("");
    try {
      const data = await forgotPassword(resetEmail);
      setIsError(false);
      setMsg(
        data.resetToken
          ? `Reset token (dev): ${data.resetToken}`
          : "If email exists, a reset token was sent."
      );
    } catch (error) {
      setIsError(true);
      setMsg(error.message);
    }
  }

  async function handleReset() {
    setMsg("");
    try {
      await resetPassword({ token: resetToken, newPassword });
      setIsError(false);
      setMsg("Password reset successful. Please login.");
      setMode("login");
    } catch (error) {
      setIsError(true);
      setMsg(error.message);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-gradient-main">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-[#3e4462]/20 blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[420px] relative z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-24 w-24 rounded-[32px] bg-[#2a2d43] shadow-neumorphic-dark mb-6 border border-white/5 relative">
            <div className="absolute inset-0 bg-primary/20 rounded-[32px] blur-[20px] animate-pulse-glow"></div>
            <Activity className="h-10 w-10 text-primary drop-shadow-[0_0_15px_rgba(0,240,255,0.8)] relative z-10" />
            <div className="absolute inset-0 rounded-[32px] border border-primary/30 z-20"></div>
          </div>
          
          <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300 drop-shadow-[0_2px_10px_rgba(0,240,255,0.3)] mb-2">
            Med<span className="text-white">Simplify</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Next-Generation Healthcare</p>
        </div>

        <div className="card-dark relative overflow-hidden border-t-2 border-t-primary/50">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <ShieldCheck className="h-48 w-48 text-white" />
          </div>
          
          <div className="relative z-10">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold text-white mb-1">
                {mode === "signup" ? "Create Account" : "Welcome Back"}
              </h2>
              <p className="text-xs font-bold text-primary uppercase tracking-widest">
                {mode === "signup" ? "Join the network" : "Secure access"}
              </p>
            </div>

            <form className="space-y-5" onSubmit={submit}>
              {mode === "signup" && (
                <div className="relative">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    className="input-field-dark pl-14"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
              )}
              
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  className="input-field-dark pl-14"
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  className="input-field-dark pl-14"
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
              </div>

              <button className="btn-primary w-full !bg-primary !text-[#0f111a] shadow-[0_0_30px_rgba(0,240,255,0.4)] mt-4 py-4 hover:shadow-[0_0_40px_rgba(0,240,255,0.6)]" type="submit">
                {mode === "signup" ? "Create Account" : "Sign In"}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10 text-center space-y-4">
              <button
                className="text-sm font-bold text-slate-300 hover:text-primary transition-colors"
                onClick={() => setMode((m) => (m === "signup" ? "login" : "signup"))}
              >
                {mode === "signup"
                  ? "Already have an account? Sign in"
                  : "Don't have an account? Sign up"}
              </button>
              
              {mode === "login" && (
                <div className="pt-2">
                  <button
                    className="text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-widest"
                    onClick={() => setShowForgot((v) => !v)}
                  >
                    {showForgot ? "Hide password recovery" : "Forgot your password?"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {showForgot && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-dark mt-6 border-t-2 border-t-primary/50"
          >
            <h3 className="text-lg font-bold text-white mb-5 text-center">Reset Password</h3>
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    className="input-field-dark pl-14"
                    placeholder="Email Address"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>
                <button className="btn-secondary !bg-[#2a2d43] text-white !border-transparent hover:border-primary/50 whitespace-nowrap !px-6" onClick={handleForgot}>
                  Send
                </button>
              </div>
              
              <div className="pt-5 border-t border-white/10">
                <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4 text-center">Have a reset token?</p>
                <div className="space-y-4">
                  <input
                    className="input-field-dark"
                    placeholder="Reset token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                  />
                  <input
                    className="input-field-dark"
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button className="btn-primary w-full !bg-primary !text-[#0f111a]" onClick={handleReset}>
                    Confirm Password
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {msg && (
          <div className={`mt-6 p-5 rounded-full text-sm font-bold flex items-center gap-3 shadow-neumorphic-dark ${isError ? 'bg-[#343852]/80 border border-red-500/30 text-red-400' : 'bg-[#343852]/80 border border-primary/30 text-primary'}`}>
            <span className={`w-3 h-3 rounded-full animate-pulse flex-shrink-0 ${isError ? 'bg-red-500 shadow-glow-emergency' : 'bg-primary shadow-glow-primary'}`} />
            {msg}
          </div>
        )}
      </motion.div>
    </main>
  );
}
