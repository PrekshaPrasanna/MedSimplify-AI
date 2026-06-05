import { Loader2 } from "lucide-react";

export default function LoadingCard({ label }) {
  return (
    <div className="card flex flex-col items-center justify-center p-12 border border-primary/20 bg-primary/5 animate-fade-in-up">
      <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
      <p className="text-sm font-bold text-primary tracking-widest uppercase">{label}</p>
    </div>
  );
}
