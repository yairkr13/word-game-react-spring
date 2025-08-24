// frontend/src/components/layout/ToastCenter.js
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * גלובל באס לטוסטים. ניתן להאזין אליו ולהציג טוסטים מכל מקום באפליקציה.
 * show(msg, variant, ms) נשאר הפונקציה הבסיסית.
 * נוספו שורטקאטס: success/error/warning/info.
 */
export const toastBus = {
    listeners: [],

    /**
     * Show a toast.
     * @param {string} msg
     * @param {"danger"|"success"|"warning"|"info"|"primary"|"secondary"|"light"|"dark"} variant
     * @param {number} ms
     */
    show(msg, variant = "danger", ms = 3500) {
        this.listeners.forEach((fn) => fn({ msg, variant, ms }));
    },

    /** Optional: manual clear from anywhere */
    clearAll() {
        this.listeners.forEach((fn) => fn({ __clear: true }));
    },

    // ✅ Shortcuts קריאים
    success(msg, ms = 3500) { this.show(msg, "success", ms); },
    error(msg, ms = 3500)   { this.show(msg, "danger",  ms); },
    warning(msg, ms = 3500) { this.show(msg, "warning", ms); },
    info(msg, ms = 3500)    { this.show(msg, "info",    ms); },
};

export default function ToastCenter() {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);
    const timersRef = useRef(new Map()); // id -> timeoutId
    const mountedRef = useRef(false);

    // Dedup (merge identical messages arriving within this window)
    const DEDUP_MS = 1500;
    const lastShownRef = useRef({ msg: "", variant: "", ts: 0, id: null });

    const location = useLocation(); // watch for route changes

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

        const onShow = (payload) => {
            // global clear command (used when route changes, or toastBus.clearAll())
            if (payload?.__clear) {
                for (const [, tid] of timersRef.current) clearTimeout(tid);
                timersRef.current.clear();
                lastShownRef.current = { msg: "", variant: "", ts: 0, id: null };
                setToasts([]);
                return;
            }

            const { msg, variant, ms } = payload;
            const now = Date.now();
            const last = lastShownRef.current;

            setToasts((prev) => {
                // Try merge with an existing identical toast
                const matchIdx = prev.findIndex((t) => t.msg === msg && t.variant === variant);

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

    // 🔹 Clear toasts automatically on route change
    useEffect(() => {
        // Any time the pathname or query changes, clear current toasts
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
