const KEY = "nohl_dojo_demo_client_id";

export function getDemoClientId(): string {
  if (typeof window === "undefined") return "ssr";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    document.cookie = `${KEY}=${id}; path=/; max-age=31536000; SameSite=Lax`;
  }
  return id;
}
