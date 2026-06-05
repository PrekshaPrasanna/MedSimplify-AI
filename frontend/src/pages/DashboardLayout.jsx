import { Activity, Menu, Bell, Stethoscope, FileText, HeartPulse, User, LayoutDashboard, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import GlobalEmergencyButton from "../components/GlobalEmergencyButton";
import ChatAssistant from "../components/ChatAssistant";
import LanguageSelector from "../components/LanguageSelector";
import { useTranslation } from "react-i18next";

export default function DashboardLayout() {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [avatarDataUrl, setAvatarDataUrl] = useState("");

  const navItems = [
    { name: t("nav.dashboard"), path: "/app/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: t("nav.prescriptions"), path: "/app/prescriptions", icon: <Stethoscope className="h-5 w-5" /> },
    { name: t("nav.reports"), path: "/app/reports", icon: <FileText className="h-5 w-5" /> },
    { name: t("nav.firstAid"), path: "/app/first-aid", icon: <HeartPulse className="h-5 w-5" /> },
    { name: t("nav.profile"), path: "/app/profile", icon: <User className="h-5 w-5" /> },
  ];

  const getPageTitle = () => {
    const item = navItems.find(i => location.pathname.includes(i.path));
    return item ? item.name : "App";
  };

  useEffect(() => {
    const id = user?._id || user?.id || user?.email || "unknown";
    const avatarKey = `medsimplify-avatar:${id}`;
    const cached = localStorage.getItem(avatarKey) || "";
    setAvatarDataUrl(cached);
  }, [user]);

  return (
    <div className="app-container">
      {/* Premium Navbar */}
      <nav className="glass-nav relative">
        <div className="flex items-center gap-4">
          <button className="h-10 w-10 flex items-center justify-center rounded-full bg-[#2a2d43] shadow-neumorphic-dark text-white active:scale-95 transition-all">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-300 drop-shadow-[0_2px_10px_rgba(0,240,255,0.3)]">
              Med<span className="text-white">Simplify</span>
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{getPageTitle()}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <button 
              className="h-10 w-10 flex items-center justify-center rounded-full bg-[#2a2d43] shadow-neumorphic-dark text-white active:scale-95 transition-all"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary shadow-glow-primary"></span>
            </button>
            
            {showNotifications && (
              <div className="absolute top-14 right-0 w-64 card-dark !p-4 shadow-[0_20px_40px_rgba(0,0,0,0.5)] z-50 animate-fade-in-up origin-top-right">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pb-2 border-b border-white/10">Notifications</h4>
                <div className="space-y-3">
                  <div className="flex gap-3 items-start">
                    <div className="h-2 w-2 rounded-full bg-primary mt-1.5 flex-shrink-0 shadow-glow-primary"></div>
                    <div>
                      <p className="text-sm font-medium text-white leading-tight">Emergency protocol updated.</p>
                      <span className="text-xs text-slate-400">Just now</span>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="h-2 w-2 rounded-full bg-white/20 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium text-slate-300 leading-tight">Report simplified successfully.</p>
                      <span className="text-xs text-slate-400">2h ago</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <LanguageSelector />
          
          <div className="flex items-center gap-2">
            <Link to="/app/profile" className="h-10 w-10 rounded-full border-2 border-[#3e4462] shadow-neumorphic-dark overflow-hidden bg-[#2a2d43] flex items-center justify-center text-primary text-sm font-bold uppercase transition-all hover:border-primary/50">
              {avatarDataUrl ? (
                <img src={avatarDataUrl} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                user?.name?.[0] || "U"
              )}
            </Link>
            
            <button 
              className="h-10 w-10 flex items-center justify-center rounded-full bg-[#e11d48]/10 text-[#e11d48] border border-transparent hover:border-[#e11d48]/50 hover:bg-[#e11d48]/20 transition-all active:scale-95"
              title="Log Out"
              onClick={async () => {
                await signOut();
                navigate("/");
              }}
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Neumorphic Grid Navigation */}
      <div className="flex justify-between md:justify-center overflow-x-auto hide-scrollbar gap-4 sm:gap-8 mb-10 mt-6 pt-4 pb-4">
        {navItems.map((item) => {
          const isActive = location.pathname.includes(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className="flex flex-col items-center gap-3 group min-w-[70px]"
            >
              <div className={isActive ? "btn-icon-active" : "btn-icon"}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-bold tracking-widest uppercase transition-colors whitespace-nowrap ${isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-300"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="animate-fade-in-up">
        <Outlet />
      </main>

      <ChatAssistant context={{ page: location.pathname }} />
      <GlobalEmergencyButton />
    </div>
  );
}
