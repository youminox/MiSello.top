export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/misello-chat";
export const OPEN_CHAT_EVENT = "misello-open-chat";

export function openStampChat(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToSimulator() {
  if (typeof document === "undefined") return;
  const el = document.getElementById("simulador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/simulador/";
  }
}
