import * as http from "./httpCategories";
import * as local from "./localCategories";

const ds = (localStorage.getItem("dataSource") ||
    process.env.REACT_APP_DATA_SOURCE ||
    "local").toLowerCase();
const useHttp = ds === "http";

export const getAll = (...a) => useHttp ? http.getAll(...a) : local.getAll(...a);
export const add    = (...a) => useHttp ? http.add(...a)    : local.add(...a);
export const remove = (...a) => useHttp ? http.remove(...a) : local.remove(...a);
