import { FormEvent, KeyboardEvent, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { chatEnabled, maxChars, useChat } from "@/components/chat/useChat";

/* ------------------------------------------------------------------ */
/* Elara: draggable + resizable portfolio mascot with chat             */
/* Poses live in /public/images/elara/{wave,present,think,cheer}.webp  */
/* ------------------------------------------------------------------ */

type Pose = "wave" | "present" | "think" | "cheer";
const POSES: Pose[] = ["present", "wave", "think", "cheer"];

/* sizes (px) — change these to set the limits */
const AV_DEFAULT = 112;
const AV_MIN = 80;
const AV_MAX = 300;
const AV_RATIO = 1.08; // height = width * ratio (matches the images)
const PANEL_DEFAULT = { w: 340, h: 470 };
const PANEL_MIN = { w: 300, h: 260 };
const PANEL_MAX_W = 640;
const EDGE = 8;

const POS_KEY = "elara-pos";
const SIZE_KEY = "elara-size";
const HIDE_KEY = "elara-hidden";
const GREET_KEY = "elara-greeted";
const TIPS_KEY = "elara-tips";

const GREETING = "Hi, I'm Elara! I can show you around Jesus's work. Tap me to ask anything!";

const pageTips: Record<string, string> = {
  "/": "Welcome! Want a quick tour? Ask me about Jesus's projects.",
  "/projects": "Start with the Cloud Resume Challenge, then peek at Clerk's Corner!",
  "/off-the-clock": "This is Jesus's off-duty side. The book club story is a fun one!",
};

const chips = ["Tell me about Jesus", "What is Clerk's Corner?", "What's the Cloud Resume Challenge?"];

type Pos = { x: number; y: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), Math.max(lo, hi));
const hOf = (w: number) => Math.round(w * AV_RATIO);
const clampPos = (p: Pos, w: number): Pos => ({
  x: clamp(p.x, EDGE, window.innerWidth - w - EDGE),
  y: clamp(p.y, EDGE, window.innerHeight - hOf(w) - EDGE),
});

function readStore(kind: "local" | "session", key: string): string | null {
  try {
    return (kind === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}
function writeStore(kind: "local" | "session", key: string, value: string) {
  try {
    (kind === "local" ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    /* storage can be blocked; that's fine */
  }
}
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ---------- links in Elara's replies ---------- */
/* She may write [label](url). Only the hosts below (and site-relative paths) become clickable. */
const ALLOWED_HOSTS = [
  "jesoyer.com",
  "www.jesoyer.com",
  "github.com",
  // add your Clerk's Corner host and your Cloud Resume (S3) host here, e.g. "clerkscorner.com"
];

/* Pages on your site she can take visitors to. Add every real page here. */
const ROUTES = ["/", "/projects", "/off-the-clock"];
const ROUTE_PREFIXES = ["/off-the-clock/"]; // e.g. article pages like /off-the-clock/some-article

const isSitePage = (path: string) => {
  const clean = path.split(/[?#]/)[0];
  return ROUTES.includes(clean) || ROUTE_PREFIXES.some((pre) => clean.startsWith(pre) && clean.length > pre.length);
};

type Seg = { text: string; href?: string };

function safeHref(raw: string): string | null {
  if (raw.startsWith("/") && !raw.startsWith("//")) return isSitePage(raw) ? raw : null;
  try {
    const u = new URL(raw);
    if ((u.protocol === "https:" || u.protocol === "http:") && ALLOWED_HOSTS.includes(u.hostname)) return u.toString();
  } catch {
    /* not a valid URL */
  }
  return null;
}

function parseSegments(text: string): Seg[] {
  const out: Seg[] = [];
  const re = /\[([^\]]{1,80})\]\(([^)\s]{1,300})\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    const href = safeHref(m[2]);
    out.push(href ? { text: m[1], href } : { text: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

function RichText({ segs, limit, onNavigate }: { segs: Seg[]; limit?: number; onNavigate: (href: string) => void }) {
  let left = limit ?? Infinity;
  return (
    <>
      {segs.map((s, i) => {
        if (left <= 0) return null;
        const t = s.text.slice(0, left);
        left -= t.length;
        return s.href ? (
          <a
            key={i}
            href={s.href}
            target={s.href.startsWith("/") ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="elara-a"
            onClick={(e) => {
              if (s.href && s.href.startsWith("/")) {
                e.preventDefault();
                onNavigate(s.href);
              }
            }}
          >
            {t}
          </a>
        ) : (
          <span key={i}>{t}</span>
        );
      })}
    </>
  );
}

/* Reveals text a few characters at a time, like she's talking. */
function Typewriter({ text, onDone, onTick, onNavigate }: { text: string; onDone: () => void; onTick: () => void; onNavigate: (href: string) => void }) {
  const segs = useMemo(() => parseSegments(text), [text]);
  const total = useMemo(() => segs.reduce((a, s) => a + s.text.length, 0), [segs]);
  const [n, setN] = useState(prefersReducedMotion() ? total : 0);
  const doneRef = useRef(onDone);
  const tickRef = useRef(onTick);
  doneRef.current = onDone;
  tickRef.current = onTick;

  useEffect(() => {
    if (n >= total) {
      doneRef.current();
      return;
    }
    const id = window.setTimeout(() => {
      setN((v) => Math.min(total, v + 2));
      tickRef.current();
    }, 22);
    return () => window.clearTimeout(id);
  }, [n, total]);

  return <RichText segs={segs} limit={n} onNavigate={onNavigate} />;
}

const Grip = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 10 10 2M6 10l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
  </svg>
);

export default function Elara() {
  const router = useRouter();
  const { messages, loading, error, send, reset } = useChat();

  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<Pos>({ x: 0, y: 0 });
  const [avW, setAvW] = useState(AV_DEFAULT);
  const [panelSize, setPanelSize] = useState(PANEL_DEFAULT);
  const [vw, setVw] = useState(1024);
  const [vh, setVh] = useState(768);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [burst, setBurst] = useState<Pose | null>(null);
  const [dragging, setDragging] = useState(false);
  const [typingIdx, setTypingIdx] = useState<number | null>(null);
  const [draft, setDraft] = useState("");

  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const avResize = useRef<{ sx: number; sy: number; w0: number } | null>(null);
  const panelResize = useRef<{ sx: number; sy: number; w0: number; h0: number; above: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  const lastAnimated = useRef(-1);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const avH = hOf(avW);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  const showBurst = useCallback(
    (p: Pose, ms: number) => {
      setBurst(p);
      later(() => setBurst((cur) => (cur === p ? null : cur)), ms);
    },
    [later]
  );

  const showBubble = useCallback(
    (text: string, ms = 7000) => {
      setBubble(text);
      later(() => setBubble((cur) => (cur === text ? null : cur)), ms);
    },
    [later]
  );

  /* ---------- mount: restore size + position, greet once per session ---------- */
  useEffect(() => {
    let w = AV_DEFAULT;
    let ps = PANEL_DEFAULT;
    const savedSize = readStore("local", SIZE_KEY);
    if (savedSize) {
      try {
        const s = JSON.parse(savedSize);
        if (typeof s.av === "number") w = clamp(s.av, AV_MIN, AV_MAX);
        if (typeof s.w === "number" && typeof s.h === "number") ps = { w: s.w, h: s.h };
      } catch {
        /* ignore bad data */
      }
    }
    let start: Pos = { x: window.innerWidth - w - 16, y: window.innerHeight - hOf(w) - 16 };
    const saved = readStore("local", POS_KEY);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (typeof p.x === "number" && typeof p.y === "number") start = p;
      } catch {
        /* ignore bad data */
      }
    }
    setAvW(w);
    setPanelSize(ps);
    setPos(clampPos(start, w));
    setVw(window.innerWidth);
    setVh(window.innerHeight);
    setHidden(readStore("session", HIDE_KEY) === "1");
    setMounted(true);

    if (readStore("session", GREET_KEY) !== "1") {
      writeStore("session", GREET_KEY, "1");
      later(() => {
        showBurst("wave", 5000);
        showBubble(GREETING, 8000);
      }, 1200);
    }
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, [later, showBurst, showBubble]);

  /* remember sizes */
  useEffect(() => {
    if (!mounted) return;
    writeStore("local", SIZE_KEY, JSON.stringify({ av: avW, w: panelSize.w, h: panelSize.h }));
  }, [mounted, avW, panelSize]);

  /* ---------- keep her on screen when the window resizes ---------- */
  useEffect(() => {
    const onResize = () => {
      setVw(window.innerWidth);
      setVh(window.innerHeight);
      setPos((p) => clampPos(p, avW));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [avW]);

  /* ---------- page-aware tips (once per page per session) ---------- */
  useEffect(() => {
    if (!mounted || open || hidden) return;
    const path = router.pathname;
    const tip = pageTips[path];
    if (!tip) return;
    const seen = (readStore("session", TIPS_KEY) || "").split("|");
    if (seen.includes(path)) return;
    // the very first page is covered by the greeting
    if (seen.length === 1 && seen[0] === "") {
      writeStore("session", TIPS_KEY, path);
      return;
    }
    writeStore("session", TIPS_KEY, [...seen, path].join("|"));
    const id = later(() => {
      showBurst("wave", 3500);
      showBubble(tip, 7000);
    }, 900);
    return () => window.clearTimeout(id);
  }, [router.pathname, mounted, open, hidden, later, showBurst, showBubble]);

  /* ---------- animate each new assistant reply ---------- */
  useEffect(() => {
    if (messages.length === 0) {
      lastAnimated.current = -1;
      setTypingIdx(null);
      return;
    }
    const i = messages.length - 1;
    if (messages[i].role === "assistant" && i > lastAnimated.current) {
      lastAnimated.current = i;
      setTypingIdx(i);
    }
  }, [messages]);

  const scrollDown = useCallback(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  useEffect(scrollDown, [messages, loading, error, scrollDown]);

  const finishTyping = useCallback(() => {
    setTypingIdx(null);
    showBurst("cheer", 2200);
  }, [showBurst]);

  /* ---------- open / close ---------- */
  const openChat = useCallback(() => {
    setOpen(true);
    setBubble(null);
    showBurst("wave", 1600);
    later(() => inputRef.current?.focus(), 50);
  }, [later, showBurst]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* ---------- dragging Elara (mouse, touch, pen) ---------- */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-nodrag]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 5) return; // a tiny wobble is still a click
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      setBubble(null);
    }
    setPos(clampPos({ x: d.ox + dx, y: d.oy + dy }, avW));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
    if (d.moved) {
      setPos((p) => {
        writeStore("local", POS_KEY, JSON.stringify(p));
        return p;
      });
      showBurst("cheer", 900);
    } else if (open) {
      setOpen(false);
    } else {
      openChat();
    }
  };

  /* ---------- resizing Elara (corner handle) ---------- */
  const growAv = useCallback((w: number) => {
    const next = clamp(Math.round(w), AV_MIN, AV_MAX);
    setAvW(next);
    setPos((p) => {
      const n = clampPos(p, next);
      writeStore("local", POS_KEY, JSON.stringify(n));
      return n;
    });
  }, []);
  const avHandleDown = (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    avResize.current = { sx: e.clientX, sy: e.clientY, w0: avW };
  };
  const avHandleMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = avResize.current;
    if (!r) return;
    const dx = e.clientX - r.sx;
    const dy = e.clientY - r.sy;
    // project the cursor movement onto the corner's diagonal so the handle follows the cursor
    growAv(r.w0 + (dx + dy * AV_RATIO) / (1 + AV_RATIO * AV_RATIO));
  };
  const avHandleUp = (e: PointerEvent<HTMLButtonElement>) => {
    avResize.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  /* keyboard: Enter/Space opens, arrows move, +/- resize */
  const onAvatarKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 60 : 20;
    const move: Record<string, Pos> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    if (move[e.key]) {
      e.preventDefault();
      setPos((p) => {
        const n = clampPos({ x: p.x + move[e.key].x, y: p.y + move[e.key].y }, avW);
        writeStore("local", POS_KEY, JSON.stringify(n));
        return n;
      });
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      growAv(avW + 12);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      growAv(avW - 12);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open ? setOpen(false) : openChat();
    }
  };

  /* ---------- resizing the chat window (corner handle) ---------- */
  const panelHandleDown = (above: boolean) => (e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    panelResize.current = { sx: e.clientX, sy: e.clientY, w0: panelSize.w, h0: panelSize.h, above };
  };
  const panelHandleMove = (e: PointerEvent<HTMLButtonElement>) => {
    const r = panelResize.current;
    if (!r) return;
    const w = clamp(r.w0 + (r.sx - e.clientX), PANEL_MIN.w, Math.min(PANEL_MAX_W, window.innerWidth - 24));
    const dh = r.above ? r.sy - e.clientY : e.clientY - r.sy;
    const h = clamp(r.h0 + dh, PANEL_MIN.h, window.innerHeight - 32);
    setPanelSize({ w, h });
  };
  const panelHandleUp = (e: PointerEvent<HTMLButtonElement>) => {
    panelResize.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  /* take the visitor to a page on the site; Elara stays with them */
  const go = (href: string) => {
    router.push(href);
    if (window.innerWidth < 520) setOpen(false); // don't cover the page on phones
    showBurst("cheer", 1500);
  };

  const hide = () => {
    setHidden(true);
    setOpen(false);
    setBubble(null);
    writeStore("session", HIDE_KEY, "1");
  };
  const unhide = () => {
    setHidden(false);
    writeStore("session", HIDE_KEY, "0");
    showBurst("wave", 2000);
  };

  /* ---------- sending ---------- */
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || loading) return;
    setDraft("");
    send(text);
  };

  if (!chatEnabled || !mounted) return null;

  if (hidden) {
    return (
      <button
        type="button"
        onClick={unhide}
        className="elara-tab"
        aria-label="Bring Elara back"
        style={{ position: "fixed", right: 16, bottom: 16, zIndex: 60 }}
      >
        ✦ Elara
        <style jsx>{`
          .elara-tab {
            background: #e8751a;
            color: #1b1816;
            border: 0;
            border-radius: 999px;
            padding: 8px 14px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
          }
        `}</style>
      </button>
    );
  }

  /* ---------- derived layout ---------- */
  const pose: Pose = loading ? "think" : burst ?? "present";
  const talking = typingIdx !== null && !loading;
  const small = vw < 520;

  const roomAbove = pos.y - 16;
  const roomBelow = vh - (pos.y + avH) - 16;
  const wantH = clamp(panelSize.h, PANEL_MIN.h, vh - 32);
  const above = roomAbove >= Math.min(wantH, 360) || roomAbove >= roomBelow;
  const ph = Math.max(200, Math.min(wantH, above ? roomAbove : roomBelow));
  const pw = clamp(panelSize.w, PANEL_MIN.w, Math.min(PANEL_MAX_W, vw - 24));
  const panelRight = clamp(pos.x + avW, pw + 12, vw - 12);
  const panelStyle = small
    ? { left: 12, right: 12, bottom: 12, height: Math.min(wantH, vh * 0.72) }
    : { left: panelRight - pw, top: above ? pos.y - ph - 8 : pos.y + avH + 8, width: pw, height: ph };

  const bubbleBelow = pos.y < 150;
  const bubbleLeft = clamp(pos.x + avW / 2 - 115, 8, vw - 238);
  const showSparkles = loading || pose === "cheer";

  return (
    <>
      {/* speech bubble */}
      {bubble && !open && (
        <div
          role="status"
          className="elara-bubble"
          style={
            bubbleBelow
              ? { left: bubbleLeft, top: pos.y + avH + 6 }
              : { left: bubbleLeft, bottom: vh - pos.y + 6 }
          }
        >
          {bubble}
          <button type="button" aria-label="Dismiss" className="elara-x" onClick={() => setBubble(null)}>
            ×
          </button>
        </div>
      )}

      {/* chat panel */}
      {open && (
        <div className="elara-wrap" style={panelStyle}>
          <div role="dialog" aria-label="Chat with Elara" className="elara-panel">
            <div className="elara-head">
              <img src="/images/elara/present.webp" alt="" className="elara-face" />
              <div className="elara-title">
                <strong>Elara</strong>
                <span>Jesus&apos;s portfolio guide · AI</span>
              </div>
              <button type="button" onClick={() => { reset(); setTypingIdx(null); }} className="elara-link">
                Clear
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="elara-close">
                ×
              </button>
            </div>

            <div ref={listRef} className="elara-list" aria-live="polite">
              <div className="elara-msg elara-bot">
                Hi, I&apos;m Elara, Jesus&apos;s guide. Ask me about his projects, his background, or what he&apos;s looking for next.
              </div>

              {messages.length === 0 && (
                <div className="elara-chips">
                  {chips.map((c) => (
                    <button key={c} type="button" disabled={loading} onClick={() => send(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} className={`elara-msg ${m.role === "user" ? "elara-me" : "elara-bot"}`}>
                  {m.role === "assistant" && i === typingIdx ? (
                    <Typewriter text={m.content} onDone={finishTyping} onTick={scrollDown} onNavigate={go} />
                  ) : m.role === "assistant" ? (
                    <RichText segs={parseSegments(m.content)} onNavigate={go} />
                  ) : (
                    m.content
                  )}
                </div>
              ))}

              {loading && <div className="elara-msg elara-bot elara-dots">Thinking<span>.</span><span>.</span><span>.</span></div>}
              {error && <div className="elara-error">{error}</div>}
            </div>

            <form onSubmit={submit} className="elara-form">
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={maxChars}
                placeholder="Ask Elara…"
                aria-label="Your question"
                disabled={loading}
              />
              <button type="submit" disabled={loading || !draft.trim()}>
                Send
              </button>
            </form>
            <p className="elara-note">AI-generated and may be imperfect. Please don&apos;t share sensitive info.</p>
          </div>

          {!small && (
            <button
              type="button"
              aria-label="Drag to resize chat window"
              title="Drag to resize"
              className={`elara-grip ${above ? "grip-tl" : "grip-bl"}`}
              onPointerDown={panelHandleDown(above)}
              onPointerMove={panelHandleMove}
              onPointerUp={panelHandleUp}
              onPointerCancel={panelHandleUp}
            >
              <Grip />
            </button>
          )}
        </div>
      )}

      {/* the mascot */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Elara, Jesus's portfolio guide. Press Enter to chat, arrow keys to move her, plus and minus to resize."
        aria-expanded={open}
        className={`elara-av ${dragging ? "is-dragging" : ""}`}
        style={{ left: pos.x, top: pos.y, width: avW, height: avH }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onAvatarKey}
      >
        <div className={`elara-inner ${pose === "think" ? "is-think" : talking ? "is-talk" : "is-idle"}`}>
          {POSES.map((p) => (
            <img
              key={p}
              src={`/images/elara/${p}.webp`}
              alt=""
              draggable={false}
              className="elara-img"
              style={{ opacity: pose === p ? 1 : 0 }}
            />
          ))}
          {showSparkles && (
            <>
              <i className="sp sp1">✦</i>
              <i className="sp sp2">✦</i>
              <i className="sp sp3">✦</i>
            </>
          )}
        </div>
        <button type="button" data-nodrag onClick={hide} aria-label="Hide Elara" className="elara-hide">
          ×
        </button>
        <button
          type="button"
          data-nodrag
          aria-label="Drag to resize Elara"
          title="Drag to resize"
          className="elara-resize"
          onPointerDown={avHandleDown}
          onPointerMove={avHandleMove}
          onPointerUp={avHandleUp}
          onPointerCancel={avHandleUp}
        >
          <Grip />
        </button>
      </div>

      <style jsx global>{`
        .elara-av { position: fixed; z-index: 60; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; outline-offset: 4px; }
        .elara-av.is-dragging { cursor: grabbing; }
        .elara-inner { position: relative; width: 100%; height: 100%; filter: drop-shadow(0 0 1.5px rgba(255,244,230,.95)) drop-shadow(0 0 10px rgba(240,138,36,.35)) drop-shadow(0 6px 8px rgba(0,0,0,.4)); transform-origin: 50% 100%; }
        .elara-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; transition: opacity .22s ease; pointer-events: none; }
        .elara-inner.is-idle { animation: elara-float 3.2s ease-in-out infinite; }
        .elara-inner.is-talk { animation: elara-talk .5s ease-in-out infinite alternate; }
        .elara-inner.is-think { animation: elara-wiggle 1.1s ease-in-out infinite; }
        .elara-av.is-dragging .elara-inner { animation: none; transform: scale(1.06) rotate(-3deg); }
        @keyframes elara-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
        @keyframes elara-talk { from { transform: translateY(0) scale(1); } to { transform: translateY(-4px) scale(1.04); } }
        @keyframes elara-wiggle { 0%,100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
        .elara-inner .sp { position: absolute; color: #e8751a; font-style: normal; font-size: 16px; animation: elara-twinkle 1s ease-in-out infinite; pointer-events: none; }
        .sp1 { left: -4px; top: 8px; } .sp2 { right: -2px; top: 0; animation-delay: .3s !important; } .sp3 { right: 6px; top: 40px; animation-delay: .6s !important; font-size: 12px !important; }
        @keyframes elara-twinkle { 0%,100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1.15); } }
        .elara-hide, .elara-resize { position: absolute; width: 24px; height: 24px; border-radius: 50%; border: 2px solid #1b1816; background: #e8751a; color: #1b1816; line-height: 1; cursor: pointer; opacity: 0; transition: opacity .15s; display: flex; align-items: center; justify-content: center; padding: 0; }
        .elara-hide { top: -6px; right: -6px; font-size: 15px; font-weight: 700; }
        .elara-resize { bottom: -6px; right: -6px; cursor: nwse-resize; touch-action: none; }
        .elara-av:hover .elara-hide, .elara-av:focus-within .elara-hide, .elara-hide:focus,
        .elara-av:hover .elara-resize, .elara-av:focus-within .elara-resize, .elara-resize:focus { opacity: 1; }
        @media (hover: none) { .elara-hide, .elara-resize { opacity: .9; } }

        .elara-bubble { position: fixed; z-index: 61; width: 230px; background: #26221f; color: #f5efe6; border: 2px solid #e8751a; border-radius: 14px; padding: 10px 28px 10px 12px; font-size: 14px; line-height: 1.35; box-shadow: 0 6px 18px rgba(0,0,0,.4); animation: elara-pop .25s ease-out; }
        .elara-x { position: absolute; top: 2px; right: 6px; border: 0; background: none; font-size: 18px; color: #e8751a; cursor: pointer; }
        @keyframes elara-pop { from { opacity: 0; transform: translateY(6px) scale(.95); } to { opacity: 1; transform: none; } }

        .elara-wrap { position: fixed; z-index: 62; }
        .elara-panel { position: absolute; inset: 0; display: flex; flex-direction: column; background: #26221f; color: #f5efe6; border: 1px solid #3f3933; border-radius: 16px; overflow: hidden; box-shadow: 0 14px 40px rgba(0,0,0,.55); animation: elara-pop .2s ease-out; }
        .elara-grip { position: absolute; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #1b1816; background: #e8751a; color: #1b1816; display: flex; align-items: center; justify-content: center; padding: 0; touch-action: none; z-index: 2; box-shadow: 0 2px 8px rgba(0,0,0,.4); }
        .grip-tl { top: -9px; left: -9px; cursor: nwse-resize; }
        .grip-bl { bottom: -9px; left: -9px; cursor: nesw-resize; transform: scaleY(-1); }
        .elara-head { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #1b1816; color: #f5efe6; border-bottom: 2px solid #e8751a; }
        .elara-face { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; object-position: 50% 14%; background: #f7dfc2; border: 2px solid #e8751a; }
        .elara-title { flex: 1; display: flex; flex-direction: column; line-height: 1.15; }
        .elara-title span { font-size: 12px; opacity: .85; }
        .elara-link, .elara-close { background: none; border: 0; color: #f5efe6; cursor: pointer; }
        .elara-link { font-size: 12px; text-decoration: underline; }
        .elara-close { font-size: 22px; line-height: 1; }
        .elara-list { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
        .elara-msg { max-width: 86%; padding: 8px 11px; border-radius: 14px; font-size: 14px; line-height: 1.4; white-space: pre-wrap; word-wrap: break-word; }
        .elara-bot { align-self: flex-start; background: #302b27; border: 1px solid #3f3933; }
        .elara-me { align-self: flex-end; background: #e8751a; color: #1b1816; }
        .elara-a { color: #f0a05c; text-decoration: underline; font-weight: 600; }
        .elara-a:hover { color: #ffc48a; }
        .elara-chips { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
        .elara-chips button { background: transparent; border: 1px solid #e8751a; color: #f0a05c; border-radius: 999px; padding: 6px 12px; font-size: 13px; cursor: pointer; }
        .elara-chips button:hover { background: rgba(232,117,26,.15); }
        .elara-dots span { animation: elara-blink 1.2s infinite; } .elara-dots span:nth-child(2) { animation-delay: .2s; } .elara-dots span:nth-child(3) { animation-delay: .4s; }
        @keyframes elara-blink { 0%,60%,100% { opacity: .2; } 30% { opacity: 1; } }
        .elara-error { color: #ff8a80; font-size: 13px; }
        .elara-form { display: flex; gap: 8px; padding: 10px 12px 4px; border-top: 1px solid #3f3933; }
        .elara-form input { flex: 1; min-width: 0; border: 1px solid #3f3933; border-radius: 10px; padding: 8px 10px; font-size: 14px; background: #1b1816; color: #f5efe6; }
        .elara-form input::placeholder { color: #b8afa5; }
        .elara-form input:focus { outline: 2px solid #e8751a; border-color: transparent; }
        .elara-form button { background: #e8751a; color: #1b1816; font-weight: 600; border: 0; border-radius: 10px; padding: 8px 14px; font-size: 14px; cursor: pointer; }
        .elara-form button:disabled { opacity: .5; cursor: default; }
        .elara-note { margin: 0; padding: 2px 12px 8px; font-size: 11px; color: #b8afa5; }

        @media (prefers-reduced-motion: reduce) {
          .elara-inner, .elara-inner.is-idle, .elara-inner.is-talk, .elara-inner.is-think, .elara-bubble, .elara-panel { animation: none !important; }
          .elara-img { transition: none; }
          .elara-inner .sp { animation: none; opacity: 1; }
        }
      `}</style>
    </>
  );
}