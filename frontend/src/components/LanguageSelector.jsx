import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { useState } from "react";

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  const languages = [
    { code: "en", name: "English" },
    { code: "hi", name: "हिंदी" },
    { code: "kn", name: "ಕನ್ನಡ" }
  ];

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng).then(() => {
      setOpen(false);
      window.location.reload();
    });
  };

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  return (
    <div className="relative z-50">
      <button 
        onClick={() => setOpen(!open)}
        className="h-10 px-3 flex items-center gap-2 rounded-full bg-[#2a2d43] shadow-neumorphic-dark text-white active:scale-95 transition-all border border-[#3e4462] hover:border-primary/50"
      >
        <Globe className="h-4 w-4 text-primary" />
        <span className="text-xs font-bold uppercase tracking-widest">{currentLang.code}</span>
      </button>

      {open && (
        <div className="absolute top-12 right-0 w-32 bg-[#2a2d43] rounded-[16px] shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-[#3e4462] overflow-hidden animate-fade-in-up origin-top-right">
          {languages.map(lng => (
            <button
              key={lng.code}
              onClick={() => changeLanguage(lng.code)}
              className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors ${
                i18n.language === lng.code 
                  ? "bg-primary text-[#0f111a]" 
                  : "text-white hover:bg-white/10"
              }`}
            >
              {lng.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
