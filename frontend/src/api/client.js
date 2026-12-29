const rawBase = import.meta.env.VITE_API_BASE_URL || "/api";
const API_BASE = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

export async function getTemplates({ signal } = {}) {
  const response = await fetch(`${API_BASE}/templates`, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("دریافت قالب‌ها با خطا روبه‌رو شد.");
  const payload = await response.json();
  return Array.isArray(payload.templates) ? payload.templates : Array.isArray(payload.data) ? payload.data : [];
}
