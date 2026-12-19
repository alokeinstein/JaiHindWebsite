import React from "react";
import { X, CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  const styles = {
    success: {
      bg: "bg-green-600 border-green-400/20 text-white",
      icon: <CheckCircle size={18} className="text-white" />,
    },
    error: {
      bg: "bg-red-600 border-red-400 text-white",
      icon: <XCircle size={18} className="text-white" />,
    },
    warning: {
      bg: "bg-yellow-500 border-yellow-400/80 text-yellow-200",
      icon: <AlertTriangle size={18} className="text-black" />,
    },
    info: {
      bg: "bg-blue-800 border-blue-400/80 text-white",
      icon: <Info size={18} className="text-white" />,
    },
  };

  const { bg, icon } = styles[type] || styles.info;

  return (
    <div
      className={`flex items-center justify-between w-72 px-4 py-2.5 rounded-xl 
      shadow-lg border backdrop-blur-md transition-all duration-200 z-999 ease-out 
      transform animate-slide-in ${bg}`}
    >
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm font-medium">{message}</span>
      </div>
      <button
        onClick={onClose}
        className="ml-2 hover:scale-110 transition-transform duration-150"
      >
        <X size={16} />
      </button>
    </div>
  );
}
