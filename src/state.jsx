import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Icon } from "./components/ui.jsx";
import { useLocalStorage } from "./hooks.js";
import { estimateValue } from "./utils.js";

/* ============================================================
   AuthContext
   ============================================================ */

/**
 * AuthContext — the signed-in user plus login / logout, available to any
 * component without passing props down (no prop drilling).
 * The "account" is just { name, email } kept in localStorage: demo only.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("decidely.demo.user", null);

  const login = useCallback((next) => setUser(next), [setUser]);
  const logout = useCallback(() => setUser(null), [setUser]);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/* ============================================================
   ToastContext
   ============================================================ */

const ToastContext = createContext(null);

let nextId = 1;

function ToastItem({ toast, onClose }) {
  useEffect(() => {
    const id = setTimeout(() => onClose(toast.id), toast.duration);
    return () => clearTimeout(id);
  }, [toast.id, toast.duration, onClose]);

  return (
    <div className={`toast toast--${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
      <Icon name={toast.type === "error" ? "info" : "check"} />
      <span className="toast__text">{toast.message}</span>
      <button type="button" className="toast__close" aria-label="Dismiss notification" onClick={() => onClose(toast.id)}>
        ×
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback((message, type = "success", duration = 4000) => {
    const id = nextId++;
    setToasts((list) => [...list.slice(-3), { id, message, type, duration }]);
  }, []);

  const api = useMemo(
    () => ({
      success: (m) => push(m, "success"),
      error: (m) => push(m, "error", 6000),
      info: (m) => push(m, "info"),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

/* ============================================================
   financeStore
   ============================================================ */

/**
 * Zustand store for the money side of the app: each signed-in user (keyed by
 * email) has a cash balance, a list of investments and a short activity log.
 *
 * Why a store instead of Context? Several far-apart components (Dashboard,
 * Investments summary, list, detail, modals) read and change this data, and
 * Zustand lets each one subscribe to only the slice it needs.
 *
 * Every action returns { ok: true } or { ok: false, error } so the UI can show
 * the problem in a form or a toast instead of silently failing.
 */

const EMPTY = { balance: 0, investments: [], activity: [] };

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

function log(account, text, amount) {
  const entry = { id: uid(), date: new Date().toISOString(), text, amount };
  return [entry, ...account.activity].slice(0, 30);
}

// eslint-disable-next-line react-refresh/only-export-components
export const useFinanceStore = create(
  persist(
    (set, get) => {
      const read = (email) => get().accounts[email] || EMPTY;
      const write = (email, account) =>
        set((s) => ({ accounts: { ...s.accounts, [email]: account } }));

      return {
        accounts: {},

        addFunds(email, amount) {
          const value = Number(amount);
          if (!(value > 0)) return { ok: false, error: "Enter an amount above zero." };
          const acc = read(email);
          write(email, {
            ...acc,
            balance: acc.balance + value,
            activity: log(acc, "Added to balance", value),
          });
          return { ok: true };
        },

        setBalance(email, amount) {
          const value = Number(amount);
          if (!(value >= 0)) return { ok: false, error: "Balance cannot be negative." };
          const acc = read(email);
          write(email, { ...acc, balance: value, activity: log(acc, "Balance set", value) });
          return { ok: true };
        },

        addInvestment(email, data) {
          const acc = read(email);
          if (data.amount > acc.balance) {
            return { ok: false, error: "This is more than your available balance." };
          }
          const investment = { ...data, id: uid(), createdAt: new Date().toISOString() };
          write(email, {
            ...acc,
            balance: acc.balance - data.amount,
            investments: [investment, ...acc.investments],
            activity: log(acc, `Invested in ${data.name}`, -data.amount),
          });
          return { ok: true, id: investment.id };
        },

        updateInvestment(email, id, patch) {
          const acc = read(email);
          const current = acc.investments.find((i) => i.id === id);
          if (!current) return { ok: false, error: "Investment not found." };
          const diff = patch.amount - current.amount; // extra money needed (or freed)
          if (diff > acc.balance) {
            return { ok: false, error: "You don't have enough available balance for this increase." };
          }
          write(email, {
            ...acc,
            balance: acc.balance - diff,
            investments: acc.investments.map((i) => (i.id === id ? { ...i, ...patch } : i)),
            activity: log(acc, `Updated ${patch.name}`, -diff),
          });
          return { ok: true };
        },

        /** Sell: the estimated current value goes back to the cash balance. */
        sellInvestment(email, id) {
          const acc = read(email);
          const current = acc.investments.find((i) => i.id === id);
          if (!current) return { ok: false, error: "Investment not found." };
          const proceeds = Math.round(estimateValue(current));
          write(email, {
            balance: acc.balance + proceeds,
            investments: acc.investments.filter((i) => i.id !== id),
            activity: log(acc, `Sold ${current.name}`, proceeds),
          });
          return { ok: true, proceeds };
        },
      };
    },
    { name: "decidely.finance.v1", version: 1 }
  )
);

/** Selector helper — returns a stable empty account for new users. */
// eslint-disable-next-line react-refresh/only-export-components
export const selectAccount = (email) => (state) => state.accounts[email] || EMPTY;
