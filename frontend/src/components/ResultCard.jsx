export default function ResultCard({ title, children, tone = "default" }) {
  const toneClass =
    tone === "warning"
      ? "border-accent-emergency/40 bg-gradient-to-br from-surface to-accent-emergency/5 shadow-glow-emergency/20"
      : "border-primary/20 bg-gradient-to-br from-surface to-background-base";

  const textToneClass =
    tone === "warning" ? "text-accent-emergency" : "text-white";

  return (
    <div
      className={`rounded-[24px] border ${toneClass} p-8 shadow-lg animate-fade-in-up`}
    >
      <h4 className={`mb-6 text-xl font-bold tracking-tight ${textToneClass}`}>{title}</h4>
      <div className="text-sm font-medium text-slate-300 leading-relaxed">{children}</div>
    </div>
  );
}
