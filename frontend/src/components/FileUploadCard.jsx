import { UploadCloud } from "lucide-react";

export default function FileUploadCard({ title, accept, onFile }) {
  return (
    <label
      className="card isolate block w-full group cursor-pointer border-dashed border-2 border-surface-border hover:border-primary/50 transition-all duration-300 bg-background-base/30 hover:bg-surface/60"
    >
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-glow-primary">
          <UploadCloud className="h-8 w-8 text-primary" />
        </div>
        <span className="text-xl font-bold text-white mb-2">{title}</span>
        <p className="text-sm font-medium text-slate-400 mb-6">Upload JPG, PNG, or PDF format files.</p>
        <div className="rounded-full bg-primary text-white px-6 py-2.5 text-sm font-bold shadow-glow-primary transition-all duration-300 group-hover:scale-105">
          Browse Files
        </div>
      </div>
      <input
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </label>
  );
}
