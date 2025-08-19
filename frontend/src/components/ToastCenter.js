// Omer And yair!!
import React, { useEffect, useRef, useState } from "react";

export const toastBus = {
    listeners: [],
    show(msg, variant = "danger", ms = 3500) {
        this.listeners.forEach(fn => fn({ msg, variant, ms }));
    }
};

export default function ToastCenter() {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    useEffect(() => {
        const onShow = ({ msg, variant, ms }) => {
            const id = ++idRef.current;
            setToasts(prev => [...prev, { id, msg, variant, ms }]);
            setTimeout(() => {
                setToasts(prev => prev.filter(t => t.id !== id));
            }, ms);
        };
        toastBus.listeners.push(onShow);
        return () => {
            toastBus.listeners = toastBus.listeners.filter(fn => fn !== onShow);
        };
    }, []);
//try
    return (
        <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 1080 }}>
            {toasts.map(t => (
                <div key={t.id} className={`toast text-bg-${t.variant} show`} role="alert" aria-live="assertive" aria-atomic="true">
                    <div className="d-flex">
                        <div className="toast-body">{t.msg}</div>
                        <button type="button" className="btn-close btn-close-white me-2 m-auto"
                                onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}/>
                    </div>
                </div>
            ))}
        </div>
    );
}
