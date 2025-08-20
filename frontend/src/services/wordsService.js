// כרגע מילים נשארות לוקאליות
import * as local from "./localWords";
// אח"כ נוסיף גם httpWords עם אותן חתימות

const impl = local;

export const list            = impl.listWords;       // (category) => [{word, hint}]
export const add             = impl.addWord;         // (category, word, hint) => {ok,error?}
export const remove          = impl.removeWord;      // (category, word) => {ok,error?}
export const removeByCategory= impl.removeCategory;  // (category) => {ok,error?}
