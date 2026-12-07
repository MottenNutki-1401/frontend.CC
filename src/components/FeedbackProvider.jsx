import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import "../styles/feedback.css";

const FeedbackContext = createContext(null);
const icons = { success: "✓", error: "!", info: "i" };

export function FeedbackProvider({ children }) {
  const [items, setItems] = useState([]);
  const [dialog, setDialog] = useState(null);
  const timers = useRef(new Map());
  const notify = useCallback((message, type = "info", key = message) => {
    if (!message) return;
    const id = `${type}:${key}`;
    setItems((current) => current.some((item) => item.id === id) ? current : [...current, { id, message, type }]);
    if (timers.current.has(id)) clearTimeout(timers.current.get(id));
    timers.current.set(id, setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
      timers.current.delete(id);
    }, type === "error" ? 6000 : 4200));
  }, []);
  const dismiss = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((current) => current.filter((item) => item.id !== id));
  };
  const confirm = useCallback((options = {}) => new Promise((resolve) => setDialog({
    title: options.title || "Are you sure?",
    message: options.message || "This action cannot be undone.",
    confirmLabel: options.confirmLabel || "Continue",
    cancelLabel: options.cancelLabel || "Cancel",
    resolve,
  })), []);
  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);
  return <FeedbackContext.Provider value={value}>
    {children}
    <div className="feedback-toast-region" aria-label="Notifications" aria-live="polite" aria-relevant="additions">
      {items.map((item) => <div className={`feedback-toast feedback-${item.type}`} key={item.id} role={item.type === "error" ? "alert" : "status"}>
        <span className="feedback-toast-icon" aria-hidden="true">{icons[item.type]}</span><span>{item.message}</span>
        <button type="button" className="feedback-dismiss" onClick={() => dismiss(item.id)} aria-label="Dismiss notification">×</button>
      </div>)}
    </div>
    {dialog && <div className="feedback-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { dialog.resolve(false); setDialog(null); } }}>
      <section className="feedback-dialog" role="alertdialog" aria-modal="true" aria-labelledby="feedback-dialog-title" aria-describedby="feedback-dialog-message">
        <span className="feedback-dialog-icon" aria-hidden="true">!</span><h2 id="feedback-dialog-title">{dialog.title}</h2><p id="feedback-dialog-message">{dialog.message}</p>
        <div className="feedback-dialog-actions"><button type="button" className="feedback-cancel" onClick={() => { dialog.resolve(false); setDialog(null); }}>{dialog.cancelLabel}</button><button type="button" className="feedback-confirm" autoFocus onClick={() => { dialog.resolve(true); setDialog(null); }}>{dialog.confirmLabel}</button></div>
      </section>
    </div>}
  </FeedbackContext.Provider>;
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("useFeedback must be used within FeedbackProvider");
  return context;
}
