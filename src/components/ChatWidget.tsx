"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatFetchedAtES } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatRecommendedProduct {
  title: string;
  badge?: string | null;
  reason?: string | null;
  url: string;
  asin?: string | null;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  live?: boolean;
  region?: AmazonRegion;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor experto de MiSello.top. Dime para qué superficie, negocio o evento necesitas tu sello (empresa, ropa escolar, fechador, bodas con lacre, packaging o scrapbooking) y te indico el modelo exacto de Trodat, Colop, Shiny o tinta compatible en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Trodat Printy 4912 o Colop Printer 30 para sello de empresa con CIF?",
  "¿Qué tinta indeleble sirve para vasos de plástico o bolsas Kraft?",
  "¿Cuántas perlas de lacre necesito para 100 invitaciones de boda?",
];

function ChatProductMiniCard({
  product,
  fallbackRegion,
  onProductClick,
}: {
  product: ChatRecommendedProduct;
  fallbackRegion: AmazonRegion;
  onProductClick: (p: ChatRecommendedProduct) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const effRegion = product.region || fallbackRegion;
  const showLivePrice = Boolean(
    effRegion === "ES" && product.live === true && product.price_display
  );
  const fetchedLabel = showLivePrice ? formatFetchedAtES(product.fetched_at) : null;
  const storeLabel = effRegion === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <div className="rounded-xl border border-[#100d0c]/12 bg-[#faf5f2] p-2.5 text-xs">
      <div className="flex items-start gap-2.5">
        {product.image_url && !imgFailed && (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
            <img
              src={product.image_url}
              alt={product.title}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-full max-w-full object-contain"
            />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          {product.badge && (
            <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
              {product.badge}
            </span>
          )}
          <p className="line-clamp-2 font-black leading-snug text-[#100d0c]">
            {product.title}
          </p>
          {product.reason && (
            <p className="line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
              {product.reason}
            </p>
          )}
          {showLivePrice && (
            <div className="flex flex-wrap items-baseline gap-1.5 pt-0.5">
              <span className="font-mono text-sm font-black text-[#100d0c]">
                {product.price_display}
              </span>
              {product.list_price_display &&
                product.list_price_display !== product.price_display && (
                  <span className="text-[10px] text-[#100d0c]/45 line-through">
                    {product.list_price_display}
                  </span>
                )}
              {product.savings_percentage && product.savings_percentage > 0 && (
                <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                  -{product.savings_percentage}%
                </span>
              )}
              {product.in_stock && (
                <span className="text-[10px] font-bold text-emerald-700">✓ En stock</span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[10px] text-[#100d0c]/55 truncate">
          {fetchedLabel ? `Act. ${fetchedLabel}` : `Enlace afiliado ${storeLabel}`}
        </span>
        <a
          href={product.url}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          onClick={() => onProductClick(product)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1.5 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
        >
          <span>{showLivePrice ? "Ver oferta" : "Ver en Amazon"}</span>
          <span className="opacity-80">→</span>
        </a>
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("misello-visitor");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("misello_visitor_id");
      if (!vid) {
        vid = `ms-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("misello_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackChatProductClick(product: ChatRecommendedProduct) {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          action: "track_click",
          session_id: sessionId,
          visitor_id: visitorId,
          article_slug: product.asin || "chat-product",
          article_title: product.title,
          category: "amazon-chat-product",
          target_url: product.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Inténtalo en unos segundos o prueba nuestro Simulador Interactivo de Sellos.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, diseña y calcula tu sello en MiSello.top/simulador/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor técnico de sellos en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiSello IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor Técnico · MiSello.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Trodat · Colop · Shiny · Tintas y Lacre en Amazon ({region})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#c8101a] text-white font-semibold"
                      : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                  }`}
                >
                  {m.content}
                </div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="mt-2 w-full max-w-[95%] space-y-2">
                      {m.recommended_products.map((prod, pIdx) => (
                        <ChatProductMiniCard
                          key={`${prod.asin || prod.title}-${pIdx}`}
                          product={prod}
                          fallbackRegion={region}
                          onProductClick={trackChatProductClick}
                        />
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2.5 text-xs font-bold text-[#100d0c]/65">
                  Consultando medidas, compatibilidad y catálogo Amazon...
                </div>
              </div>
            )}
            {!loading && suggestions.length > 0 && messages.length <= 2 && (
              <div className="space-y-1.5 pt-1">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="block w-full rounded-xl border border-[#100d0c]/15 bg-[#faf5f2] px-3 py-2 text-left text-xs font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: sello para bolsas Kraft o ropa..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-45"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
