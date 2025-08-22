// frontend/src/components/layout/ToastCenter.js
import React, { useEffect, useRef, useState } from "react";

export const toastBus = {
    listeners: [],
    show(msg, variant = "danger", ms = 3500) {
        this.listeners.forEach((fn) => fn({ msg, variant, ms }));
    },
};

export default function ToastCenter() {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);
    const timersRef = useRef(new Map()); // id -> timeoutId
    const mountedRef = useRef(false);

    useEffect(() => {
        mountedRef.current = true;

        const onShow = ({ msg, variant, ms }) => {
            const id = ++idRef.current;
            // הוספה
            setToasts((prev) => [...prev, { id, msg, variant, ms }]);
            // תזמון הסרה
            const tid = setTimeout(() => {
                // אל תיגע ב-state אם פורקנו
                if (!mountedRef.current) return;
                setToasts((prev) => prev.filter((t) => t.id !== id));
                timersRef.current.delete(id);
            }, ms);
            timersRef.current.set(id, tid);
        };

        toastBus.listeners.push(onShow);
        return () => {
            // מסמן כלא-ממונט, מנקה מאזין + כל הטיימרים
            mountedRef.current = false;
            toastBus.listeners = toastBus.listeners.filter((fn) => fn !== onShow);
            for (const [, tid] of timersRef.current) {
                clearTimeout(tid);
            }
            timersRef.current.clear();
        };
    }, []);

    // סגירה ידנית של טוסט
    const closeToast = (id) => {
        const tid = timersRef.current.get(id);
        if (tid) {
            clearTimeout(tid);
            timersRef.current.delete(id);
        }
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
                        <div className="toast-body">{t.msg}</div>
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
