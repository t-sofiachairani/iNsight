import React from "react";
import { Sparkles, Loader2, Bot, Target } from "lucide-react";

export const AICard = ({ type, loading, title, description, onGenerate }) => {
  const isPersona = type === "persona";

  const Icon = isPersona ? Bot : Target;
  const label = isPersona ? "AI Persona" : "AI Strategy";

  const defaultTitle = isPersona
    ? "Generate AI Customer Persona"
    : "Generate AI Business Strategy";

  const defaultDesc = isPersona
    ? "Generate a storytelling profile for this segment: motivations, behavior, and buying patterns."
    : "Generate practical campaign ideas, retention levers, and upsell strategy for this segment.";

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-5 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
          <Icon className="w-4 h-4 text-slate-700" />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            {label}
          </p>
          <p className="text-sm font-semibold text-slate-900">
            {title || defaultTitle}
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        {description || defaultDesc}
      </p>

      <button
        type="button"
        onClick={onGenerate}
        disabled={loading}
        className="
          inline-flex items-center justify-center gap-2
          mt-auto px-3 py-2 rounded-xl text-xs font-medium
          bg-slate-900 text-white hover:bg-slate-800
          disabled:opacity-60 disabled:cursor-not-allowed
        "
      >
        {loading ? (
          <>
            <Loader2 className="w-3 h-3 animate-spin" />
            Generating with AI...
          </>
        ) : (
          <>
            <Sparkles className="w-3 h-3" />
            Generate with AI
          </>
        )}
      </button>
    </div>
  );
};