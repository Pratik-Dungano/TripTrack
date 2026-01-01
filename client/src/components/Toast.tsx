"use client";
import { useState, useCallback, useContext, createContext } from "react";
const ToastContext = createContext<any>(null);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ type: "error" | "success"; msg: string } | null>(null);
  const setError = useCallback((msg: string) => setToast({ type: "error", msg }), []);
  const setSuccess = useCallback((msg: string) => setToast({ type: "success", msg }), []);
  const clear = useCallback(() => setToast(null), []);
  return (
    <ToastContext.Provider value={{ setError, setSuccess }}>
      {children}
      {toast && (
        <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-xl font-semibold flex items-center gap-2 transition-all ${toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}
             onClick={clear}>
          <span>{toast.msg}</span>
          <button onClick={clear} className="ml-3 p-1 bg-white rounded text-xs text-red-600">X</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}
export function useToast() {
  return useContext(ToastContext);
}