// src/hooks/useQuery.js
import { useMemo } from "react";
import { useLocation } from "react-router-dom";

/**
 * useQuery
 * שימוש:
 *   const query = useQuery();
 *   const category = query.get("category");
 */
export default function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}
