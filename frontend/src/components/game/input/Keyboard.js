import React from "react";

const EN_LAYOUT = [
    ["q","w","e","r","t","y","u","i","o","p"],
    ["a","s","d","f","g","h","j","k","l"],
    ["z","x","c","v","b","n","m"]
];

/**
 * Keyboard
 * On-screen QWERTY keyboard component.
 * - Renders three rows of letters
 * - Highlights letters based on guess result (hit/miss/unused)
 * - Calls `onLetter` when a key is clicked
 *
 * @param {Object} props
 * @param {Function} props.onLetter - Callback when a key is clicked
 * @param {boolean} props.disabled - Disables all keys if true
 * @param {Set<string>} props.guessedLetters - Set of correctly guessed uppercase letters
 * @param {Set<string>} props.wrongLetters - Set of incorrectly guessed uppercase letters
 */
export default function Keyboard({
                                     onLetter,
                                     disabled = false,
                                     guessedLetters = new Set(),
                                     wrongLetters = new Set()
                                 }) {
    const rowStyle = { display: "flex", gap: 6, justifyContent: "center", margin: "6px 0" };

    // Button styling changes depending on state (unused, hit, miss)
    const btnStyle = (state) => ({
        padding: "10px 12px",
        minWidth: 36,
        borderRadius: 12,
        border: "1px solid #ddd",
        cursor: state === "unused" && !disabled ? "pointer" : "default",
        opacity: disabled ? 0.5 : (state === "unused" ? 1 : 0.7),
        userSelect: "none",
        fontWeight: 600,
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        transition: "transform .05s ease",
        ...(state === "hit"  ? { background: "#d1fae5", borderColor: "#34d399" } : {}),
        ...(state === "miss" ? { background: "#fee2e2", borderColor: "#f87171" } : {})
    });

    /**
     * Determines key state based on guessed/wrong sets.
     * Normalizes everything to uppercase for consistency.
     */
    const stateOf = (ch) => {
        const chUp = ch.toUpperCase();
        if (guessedLetters.has(chUp)) return "hit";
        if (wrongLetters.has(chUp)) return "miss";
        return "unused";
    };

    return (
        <div style={{ marginTop: 12 }}>
            {EN_LAYOUT.map((row, i) => (
                <div key={i} style={rowStyle}>
                    {row.map((ch) => {
                        const chUp = ch.toUpperCase();
                        const s = stateOf(ch);
                        return (
                            <button
                                key={chUp}
                                type="button"
                                style={btnStyle(s)}
                                disabled={disabled || s !== "unused"}
                                onClick={() => onLetter && onLetter(chUp)} // always send uppercase to handler
                                onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.98)")}
                                onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                            >
                                {chUp}
                            </button>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
