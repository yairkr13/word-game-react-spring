const base = "/api/categories";

export async function getAll() {
    const res = await fetch(base);
    if (!res.ok) throw new Error(`categories failed: ${res.status}`);
    return await res.json();                     // ["animals","fruits",...]
}
