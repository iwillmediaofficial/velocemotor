import { createContext, type ComponentChildren } from 'preact';
import { useContext, useEffect, useRef, useState } from 'preact/hooks';

/* ---------- toasts ---------- */
type Toast = { id: number; msg: string; kind: 'ok' | 'bad' | 'info' };
const ToastCtx = createContext<(msg: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ComponentChildren }) {
  const [list, setList] = useState<Toast[]>([]);
  const push = (msg: string, kind: Toast['kind'] = 'ok') => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, msg, kind }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4500);
  };
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div class="toasts" aria-live="polite">{list.map((t) => <div class={`toast ${t.kind}`}>{t.msg}</div>)}</div>
    </ToastCtx.Provider>
  );
}

/* ---------- modal ---------- */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ComponentChildren; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>('input,select,textarea,button:not(.x)')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, []);
  return (
    <div class="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div class="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref} style={wide ? 'width:min(960px,100%)' : ''}>
        <div class="modal-head"><h2>{title}</h2><button type="button" class="x" aria-label="Close" onClick={onClose}>×</button></div>
        {children}
      </div>
    </div>
  );
}

export const Status = ({ s }: { s: string }) => <span class={`st ${s}`}>{s}</span>;

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label class="switch" title={label}>
      <input type="checkbox" checked={checked} aria-label={label} onChange={(e) => onChange(e.currentTarget.checked)} />
      <span />
    </label>
  );
}

export const Empty = ({ children }: { children: ComponentChildren }) => <div class="empty">{children}</div>;
export const Loading = () => <p class="muted" style="padding:20px">Loading…</p>;

/* ---------- upload heading with an "i" button: best pixel size, shape and file size ---------- */
export type ImgSpec = { use: string; px: string; shape: string };
let helpSeq = 0;
export function UploadHeading({ title, specs, tips = [] }: { title: string; specs: ImgSpec[]; tips?: string[] }) {
  const [open, setOpen] = useState(false);
  const [id] = useState(() => `img-help-${++helpSeq}`);
  return (
    <>
      <span class="up-head">
        {title}
        <button type="button" class="info-btn" aria-label={`Best image size for ${title}`} aria-expanded={open} aria-controls={id}
          title="Best image size" onClick={() => setOpen((o) => !o)}>i</button>
      </span>
      {open && (
        <div id={id} class="img-help">
          <table>
            <thead><tr><th>Use</th><th>Best size</th><th>Shape</th></tr></thead>
            <tbody>{specs.map((s) => <tr><td>{s.use}</td><td><b>{s.px}</b></td><td>{s.shape}</td></tr>)}</tbody>
          </table>
          <p><b>File:</b> JPG, PNG or WebP, ideally <b>1–5 MB</b> (up to about 10 MB is fine). The admin converts it to small, fast
            WebP files (usually under 300 KB) automatically, so there is no need to compress it first.</p>
          <ul>
            {tips.map((t) => <li>{t}</li>)}
            <li>Use the original photo. Screenshots and WhatsApp-forwarded images are already low quality and look blurry.</li>
          </ul>
        </div>
      )}
    </>
  );
}
