import { useMemo } from "react";
import { useLocation } from "react-router-dom";

/**
 * useQuery
 * Custom hook to parse and access query parameters from the current URL.
 *
 * @example
 * const query = useQuery();
 * const category = query.get("category");
 *
 * @returns {URLSearchParams} Instance of URLSearchParams for the current location.search
 */
export default function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}
