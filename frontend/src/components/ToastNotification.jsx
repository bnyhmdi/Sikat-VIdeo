import React from 'react';
import { Sparkles, CheckCircle, X } from 'lucide-react';

export default function ToastNotification({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[1000] animate-bounce">
      <div className="bg-[#FFDE00] text-black px-5 py-3 neo-border-thick neo-shadow font-['Space_Grotesk'] text-sm font-black flex items-center gap-3 rotate-[-1deg]">
        <CheckCircle className="w-5 h-5 text-black stroke-[3]" />
        <span>{toast}</span>
        <button
          onClick={onClose}
          className="ml-2 hover:opacity-70 text-black font-black"
        >
          <X className="w-4 h-4 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}
