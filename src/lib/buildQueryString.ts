export function buildQueryString<T extends object>(params: T) {
  const searchParams = new URLSearchParams();

  for (const key of Object.keys(params)) {
    const value = params[key as keyof T];
    // The backend rejects empty values (`search=`) with 400, and reads an
    // empty price/rating/duration filter as 0, so leave them out.
    if (
      (typeof value === "string" && value !== "") ||
      (typeof value === "number" && Number.isFinite(value))
    ) {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}
