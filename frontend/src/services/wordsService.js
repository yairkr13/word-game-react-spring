import * as http from "./httpWords";
import * as localSrc from "./localWords";

// בוחר מקור נתונים: localStorage או HTTP (אפשר להחליף דרך localStorage.setItem('dataSource', 'http'))
const ds = (localStorage.getItem("dataSource") ||
    process.env.REACT_APP_DATA_SOURCE ||
    "local").toLowerCase();
const useHttp = ds === "http";

// --- API אחיד שהפרונט משתמש בו ---

export const list = async (category) =>
    useHttp ? http.list(category) : Promise.resolve(localSrc.listWords(category));

export const add = async (category, word, hint) =>
    useHttp ? http.add(category, word, hint) : Promise.resolve(localSrc.addWord(category, word, hint));

export const remove = async (category, word) =>
    useHttp ? http.remove(category, word) : Promise.resolve(localSrc.removeWord(category, word));

export const removeByCategory = async (category) =>
    useHttp ? Promise.resolve({ ok: true }) : Promise.resolve(localSrc.removeCategory(category));

export const random = async (category) => {
    if (useHttp) return http.random(category);
    const r = localSrc.pickRandomByCategory(category);
    return r ? { word: r.word, hint: r.hint } : null;
};
