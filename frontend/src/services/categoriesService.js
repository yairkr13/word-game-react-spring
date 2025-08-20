// בורר אימפלמנטציה: כרגע נשארים על local
import * as local from "./localCategories";
// כשנעבור ל-backend נצרף:
// import * as http from "./httpCategories";

const impl = local; // בשלב זה

export const getAll = impl.getAll;   // () => string[]
export const add    = impl.add;      // (name) => {ok, error?}
export const remove = impl.remove;   // (name) => {ok, error?}
