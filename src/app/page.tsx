"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChatImage, ChatMessage, ChatStreamEvent } from "@/lib/types";

interface DisplayMessage extends ChatMessage {
  /** data URL for showing an uploaded photo in the user's bubble */
  imagePreview?: string;
  /** tool labels shown while this assistant turn was being produced */
  toolNotes?: string[];
  pending?: boolean;
}

const GREETING: DisplayMessage =
  {
    role: "assistant",
    content:
      "Namaste! 🙏 I'm **KisanMitra**, your farming friend. I can help with crop choices, prices, government schemes, sick crops (send a photo), tools, and finding buyers.\n\nTell me a little about yourself to get started — what's your **name and where is your farm** (state and district)? You can type or talk in your own language. 🌱",
  };

const QUICK_CHIPS = [
  { label: "Which crop should I grow?", emoji: "🌱" },
  { label: "My crop looks sick (I'll send a photo)", emoji: "🦠" },
  { label: "What price will I get for my crop?", emoji: "💰" },
  { label: "Any government schemes for me?", emoji: "🏛️" },
  { label: "Tell me about a tool or machine", emoji: "🚜" },
  { label: "I want to find a buyer", emoji: "🤝" },
];

const STT_LANGS = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ" },
  { code: "mr-IN", label: "मराठी" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "bn-IN", label: "বাংলা" },
  { code: "gu-IN", label: "ગુજરાતી" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
];

// ---- tiny, safe markdown-ish renderer (no dangerouslySetInnerHTML) ----
function renderInline(text: string, keyBase: string) {
  // Split on **bold** segments.
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) {
      return <strong key={`${keyBase}-${i}`}>{p.slice(2, -2)}</strong>;
    }
    return <span key={`${keyBase}-${i}`}>{p}</span>;
  });
}

function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flushList = (key: string) => {
    if (list.length) {
      blocks.push(
        <ul key={`ul-${key}`}>
          {list.map((li, i) => (
            <li key={`li-${key}-${i}`}>{renderInline(li, `li-${key}-${i}`)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    if (bullet) {
      list.push(bullet[1]);
    } else if (line.trim() === "") {
      flushList(`${idx}`);
    } else {
      flushList(`${idx}`);
      blocks.push(<p key={`p-${idx}`}>{renderInline(line, `p-${idx}`)}</p>);
    }
  });
  flushList("end");
  return <div className="msg">{blocks}</div>;
}

/** Downscale + compress an uploaded image to keep payloads light. */
function fileToCompressedImage(file: File): Promise<ChatImage & { previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load image"));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const data = dataUrl.split(",")[1] ?? "";
        resolve({ mediaType: "image/jpeg", data, previewUrl: dataUrl });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [messages, setMessages] = useState<DisplayMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<(ChatImage & { previewUrl: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const [sttLang, setSttLang] = useState("en-IN");
  const [mounted, setMounted] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Computed after mount to avoid SSR/CSR hydration mismatches.
  const speechSupported = useMemo(
    () => mounted && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window),
    [mounted],
  );
  const ttsSupported = useMemo(() => mounted && "speechSynthesis" in window, [mounted]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*_#`]/g, ""));
    u.rate = 0.98;
    window.speechSynthesis.speak(u);
  }, []);

  const buildPayload = useCallback((all: DisplayMessage[]): ChatMessage[] => {
    // Send full image bytes only on the most-recent user message; older images
    // are noted in text to keep the request light.
    let lastUserWithImage = -1;
    all.forEach((m, i) => {
      if (m.role === "user" && m.image) lastUserWithImage = i;
    });
    return all
      .filter((m) => !m.pending)
      .map((m, i) => {
        if (m.role === "user" && m.image && i !== lastUserWithImage) {
          return { role: m.role, content: `${m.content} [photo shared earlier]`.trim() };
        }
        return { role: m.role, content: m.content, image: m.image };
      });
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if ((!trimmed && !pendingImage) || loading) return;

      const userMsg: DisplayMessage = {
        role: "user",
        content: trimmed,
        image: pendingImage ? { mediaType: pendingImage.mediaType, data: pendingImage.data } : undefined,
        imagePreview: pendingImage?.previewUrl,
      };
      const assistantMsg: DisplayMessage = { role: "assistant", content: "", toolNotes: [], pending: true };

      const history = [...messages, userMsg];
      setMessages([...history, assistantMsg]);
      setInput("");
      setPendingImage(null);
      setLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: buildPayload(history) }),
        });
        if (!res.ok || !res.body) {
          throw new Error(`Request failed (${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let assembled = "";

        const applyEvent = (evt: ChatStreamEvent) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (!last || last.role !== "assistant") return prev;
            if (evt.type === "text") {
              assembled += evt.text;
              last.content = assembled;
            } else if (evt.type === "tool") {
              last.toolNotes = [...(last.toolNotes || []), evt.label];
            } else if (evt.type === "error") {
              last.content = (last.content ? last.content + "\n\n" : "") + `⚠️ ${evt.message}`;
            } else if (evt.type === "done") {
              last.pending = false;
            }
            return next;
          });
        };

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              applyEvent(JSON.parse(line) as ChatStreamEvent);
            } catch {
              /* ignore malformed partial */
            }
          }
        }

        if (autoSpeak && assembled.trim()) speak(assembled);
      } catch (err) {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === "assistant") {
            last.content =
              (last.content ? last.content + "\n\n" : "") +
              `⚠️ ${err instanceof Error ? err.message : "Could not reach the assistant."}`;
            last.pending = false;
          }
          return next;
        });
      } finally {
        setLoading(false);
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === "assistant") last.pending = false;
          return next;
        });
      }
    },
    [messages, pendingImage, loading, autoSpeak, speak, buildPayload],
  );

  const onPickImage = useCallback(async (file: File | undefined) => {
    if (!file) return;
    try {
      const img = await fileToCompressedImage(file);
      setPendingImage(img);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMic = useCallback(() => {
    if (!speechSupported) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const rec = new SR();
    rec.lang = sttLang;
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setInput((finalText + interim).trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }, [listening, speechSupported, sttLang]);

  return (
    <main className="flex-1 flex flex-col mx-auto w-full max-w-3xl px-3 sm:px-4 pb-3">
      {/* Messages */}
      <div ref={scrollRef} className="scroll-thin flex-1 overflow-y-auto py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-leaf-600 text-white px-4 py-2.5 shadow-sm"
                  : "max-w-[88%] rounded-2xl rounded-bl-sm bg-white border border-black/5 px-4 py-3 shadow-sm"
              }
            >
              {m.imagePreview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.imagePreview}
                  alt="uploaded crop"
                  className="mb-2 rounded-lg max-h-56 object-cover"
                />
              )}
              {m.toolNotes && m.toolNotes.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {m.toolNotes.map((t, ti) => (
                    <span
                      key={ti}
                      className="text-[11px] bg-wheat-400/20 text-soil-900 rounded-full px-2 py-0.5 border border-wheat-400/40"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
              {m.role === "assistant" ? (
                <div className="text-[15px] leading-relaxed text-soil-900">
                  {m.content ? (
                    <RichText text={m.content} />
                  ) : m.pending ? (
                    <span className="inline-flex gap-1 text-leaf-600">
                      <span className="dot">●</span>
                      <span className="dot">●</span>
                      <span className="dot">●</span>
                    </span>
                  ) : null}
                </div>
              ) : (
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{m.content}</p>
              )}
              {m.role === "assistant" && m.content && !m.pending && ttsSupported && (
                <button
                  onClick={() => speak(m.content)}
                  className="mt-2 text-[12px] text-leaf-600 hover:text-leaf-700 inline-flex items-center gap-1"
                  aria-label="Read aloud"
                >
                  🔊 Read aloud
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick-start chips (shown early) */}
      {messages.length <= 2 && (
        <div className="flex flex-wrap gap-2 pb-2">
          {QUICK_CHIPS.map((c) => (
            <button
              key={c.label}
              onClick={() => send(c.label)}
              disabled={loading}
              className="text-sm bg-white border border-leaf-100 hover:border-leaf-400 hover:bg-leaf-50 text-soil-900 rounded-full px-3 py-1.5 shadow-sm disabled:opacity-50"
            >
              <span className="mr-1">{c.emoji}</span>
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <div className="rounded-2xl border border-black/10 bg-white shadow-sm p-2">
        {pendingImage && (
          <div className="flex items-center gap-2 px-1 pb-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pendingImage.previewUrl} alt="to send" className="h-12 w-12 rounded object-cover" />
            <span className="text-xs text-soil-700">Photo attached</span>
            <button
              onClick={() => setPendingImage(null)}
              className="text-xs text-red-500 hover:underline ml-auto"
            >
              Remove
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => onPickImage(e.target.files?.[0])}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            title="Send a crop photo"
            className="shrink-0 h-10 w-10 rounded-full hover:bg-leaf-50 text-xl disabled:opacity-50"
            aria-label="Attach photo"
          >
            📷
          </button>
          {speechSupported && (
            <button
              onClick={toggleMic}
              disabled={loading}
              title="Speak"
              className={`shrink-0 h-10 w-10 rounded-full text-xl disabled:opacity-50 ${
                listening ? "bg-red-100 animate-pulse" : "hover:bg-leaf-50"
              }`}
              aria-label="Voice input"
            >
              🎤
            </button>
          )}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            placeholder={listening ? "Listening…" : "Ask anything — type or talk in your language…"}
            className="flex-1 resize-none max-h-32 px-2 py-2.5 outline-none text-[15px] bg-transparent"
          />
          <button
            onClick={() => send(input)}
            disabled={loading || (!input.trim() && !pendingImage)}
            className="shrink-0 h-10 px-4 rounded-full bg-leaf-600 hover:bg-leaf-700 text-white font-medium disabled:opacity-40"
          >
            Send
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3 pt-2 px-1 text-xs text-soil-700">
        <label className="inline-flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={autoSpeak}
            onChange={(e) => setAutoSpeak(e.target.checked)}
            className="accent-leaf-600"
          />
          Read replies aloud
        </label>
        {speechSupported && (
          <label className="inline-flex items-center gap-1.5">
            🎤 voice language:
            <select
              value={sttLang}
              onChange={(e) => setSttLang(e.target.value)}
              className="bg-white border border-black/10 rounded px-1.5 py-0.5"
            >
              {STT_LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="text-center text-[11px] text-soil-700/60 pt-2">
        Prices, schemes & specs shown are indicative sample data for this demo — confirm important
        figures with your mandi / KVK / official source.
      </p>
    </main>
  );
}
