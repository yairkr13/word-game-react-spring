import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * toastBus
 * Global pub-sub object for triggering toast notifications.
 * Any component can call toastBus.show()/success()/error()/warning()/info()
 * and the ToastCenter will render them.
 */
export const toastBus = {
    listeners: [],

    /**
     * Show a toast with message, variant, and duration.
     * @param {string} msg
     * @param {"danger"|"success"|"warning"|"info"|"primary"|"secondary"|"light"|"dark"} variant
     * @param {number} ms - Duration in milliseconds before auto-dismiss
     */
    show(msg, variant = "danger", ms = 3500) {
        this.listeners.forEach((fn) => fn({ msg, variant, ms }));
    },

    // Convenience shortcuts
    success(msg, ms = 3500) { this.show(msg, "success", ms); },
    error(msg, ms = 3500)   { this.show(msg, "danger",  ms); },
    warning(msg, ms = 3500) { this.show(msg, "warning", ms); },
    info(msg, ms = 3500)    { this.show(msg, "info",    ms); },
};

/**
 * ToastCenter
 * React component that listens to toastBus events and renders toast notifications.
 * - Supports deduplication of repeated messages within a short window
 * - Cleans up timers when unmounted or when route changes
 */
export default function ToastCenter() {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);
    const timersRef = useRef(new Map()); // Maps toast id -> timeoutId
    const mountedRef = useRef(false);

    // Deduplication window (ms)
    const DEDUP_MS = 1500;

    // Tracks last shown toast to detect duplicates
    const lastShownRef = useRef(
        /** @type {{ msg: string, variant: string, ts: number, id: number|null }} */
        ({ msg: "", variant: "", ts: 0, id: null })
    );

    const location = useLocation();

    const clearTimer = (id) => {
        const tid = timersRef.current.get(id);
        if (tid) {
            clearTimeout(tid);
            timersRef.current.delete(id);
        }
    };

    const startTimer = (id, ms) => {
        clearTimer(id);
        const tid = setTimeout(() => {
            if (!mountedRef.current) return;
            setToasts((prev) => prev.filter((t) => t.id !== id));
            timersRef.current.delete(id);
        }, ms);
        timersRef.current.set(id, tid);
    };

    useEffect(() => {
        mountedRef.current = true;

        /**
         * Toast event handler.
         * Accepts payload with msg/variant/ms or __clear command.
         * @typedef {{ msg?: string, variant?: string, ms?: number, __clear?: boolean }} ToastPayload
         */
        const onShow = (payload) => {
            if (payload && payload["__clear"]) {
                // Global clear command (used on route changes, etc.)
                for (const [, tid] of timersRef.current) clearTimeout(tid);
                timersRef.current.clear();
                lastShownRef.current = { msg: "", variant: "", ts: 0, id: null };
                setToasts([]);
                return;
            }

            const { msg = "", variant = "info", ms = 3500 } = payload || {};
            const now = Date.now();
            const last = lastShownRef.current;

            setToasts((prev) => {
                const matchIdx = prev.findIndex(
                    (t) => t.msg === msg && t.variant === variant
                );

                // Merge into existing toast if same message within dedup window
                if (matchIdx !== -1 && now - last.ts < DEDUP_MS) {
                    const target = prev[matchIdx];
                    const updated = { ...target, count: (target.count || 1) + 1 };
                    startTimer(updated.id, ms);
                    const next = prev.slice();
                    next[matchIdx] = updated;
                    lastShownRef.current = { msg, variant, ts: now, id: updated.id };
                    return next;
                }

                // Otherwise create a new toast
                const id = ++idRef.current;
                const next = [...prev, { id, msg, variant, ms, count: 1 }];
                startTimer(id, ms);
                lastShownRef.current = { msg, variant, ts: now, id };
                return next;
            });
        };

        toastBus.listeners.push(onShow);
        return () => {
            mountedRef.current = false;
            toastBus.listeners = toastBus.listeners.filter((fn) => fn !== onShow);
            for (const [, tid] of timersRef.current) clearTimeout(tid);
            timersRef.current.clear();
        };
    }, []);

    // Auto-clear toasts on route change
    useEffect(() => {
        for (const [, tid] of timersRef.current) clearTimeout(tid);
        timersRef.current.clear();
        lastShownRef.current = { msg: "", variant: "", ts: 0, id: null };
        setToasts([]);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.pathname, location.search]);

    const closeToast = (id) => {
        clearTimer(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <div
            className="toast-container position-fixed top-0 end-0 p-3"
            style={{ zIndex: 1080 }}
            aria-live="polite"
            aria-atomic="true"
        >
            {toasts.map((t) => (
                <div
                    key={t.id}
                    className={`toast text-bg-${t.variant} show`}
                    role="alert"
                    aria-live="assertive"
                    aria-atomic="true"
                >
                    <div className="d-flex">
                        <div className="toast-body">
                            {t.msg}
                            {t.count > 1 ? (
                                <span className="ms-2 fw-semibold">{`(×${t.count})`}</span>
                            ) : null}
                        </div>
                        <button
                            type="button"
                            className="btn-close btn-close-white me-2 m-auto"
                            aria-label="Close"
                            onClick={() => closeToast(t.id)}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}
