import { useId, useState } from "react";
import { ExternalLink, Plus, Trash2, X } from "lucide-react";
import { AutoText, useDoc } from "./Sections";
import { ImageDrop } from "../components/editing";
import { uid } from "../lib/hooks";
import { linkLabel, linkPreview, parseLinkInput, safeHref, type LinkItem, type LinkSource } from "./linkEmbed";

const SOURCE_LABEL: Record<LinkSource, string> = {
  figma: "Figma", figma_site: "Figma Make", claude: "Claude", claude_private: "Claude", web: "Link",
};

/** Hint shown in place of a preview, by where the link points. */
const NO_PREVIEW: Record<LinkSource, string> = {
  figma: "Este link de Figma no se puede mostrar aquí. Usa un link de diseño, prototipo o FigJam, o sube una captura.",
  figma_site: "Este link no se puede mostrar aquí. Sube una captura como vista previa.",
  claude: "Para verlo aquí, publica el artifact en Claude y pega su código para insertar (Get embed code). También puedes subir una captura.",
  claude_private: "Este artifact es privado: solo se abre con tu cuenta de Claude. Publícalo y pega su código para insertar, o sube una captura.",
  web: "Este link no se puede mostrar aquí. Sube una captura como vista previa.",
};

type SetFn = (v: unknown) => void;

/** A list of links (Figma, Claude artifacts, published prototypes), each with a live preview, a screenshot or a hint. */
export function LinksBody({ items, set, ex }: { items: LinkItem[]; set: SetFn; ex: LinkItem[] }) {
  const { T, readOnly } = useDoc();
  const [draft, setDraft] = useState("");
  const [bad, setBad] = useState(false);
  const inputId = useId();
  const upd = (id: string, p: Partial<LinkItem>) => set(items.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const add = () => {
    const parsed = parseLinkInput(draft);
    if (!parsed) { setBad(true); return; }
    set([...items, { id: uid(), title: "", note: "", ...parsed }]);
    setDraft(""); setBad(false);
  };

  return (
    <div className="space-y-4">
      {readOnly && !items.length && <p className="text-ink-3">—</p>}
      {items.map((it) => <LinkCard key={it.id} item={it} upd={(p) => upd(it.id, p)} remove={() => set(items.filter((x) => x.id !== it.id))} />)}
      {!readOnly && (
        <div className="rounded-xl border border-dashed border-line p-3 print:hidden">
          <label htmlFor={inputId} className="text-[12px] font-medium text-ink-2">{T("Pega un link de Figma o Claude, o un código para insertar")}</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <input id={inputId} value={draft} aria-invalid={bad || undefined} placeholder={ex[0]?.url || "https://www.figma.com/proto/…"}
              onChange={(e) => { setDraft(e.target.value); setBad(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
              className="field min-w-0 flex-1" />
            <button type="button" onClick={add} disabled={!draft.trim()}
              className="focus-ring flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[13px] font-medium text-on-accent disabled:opacity-50">
              <Plus size={14} aria-hidden /> {T("Agregar link")}
            </button>
          </div>
          {bad && <p role="alert" className="mt-1.5 text-[12px] text-bad">{T("No es un link válido: debe empezar con https://")}</p>}
        </div>
      )}
    </div>
  );
}

function LinkCard({ item, upd, remove }: { item: LinkItem; upd: (p: Partial<LinkItem>) => void; remove: () => void }) {
  const { T, readOnly } = useDoc();
  const pv = linkPreview(item);
  const name = linkLabel(item);
  const href = safeHref(item.url);
  return (
    <article className="group overflow-hidden rounded-xl border border-line break-inside-avoid">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="shrink-0 rounded-md bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold text-accent">{T(SOURCE_LABEL[pv.source])}</span>
        {readOnly ? <p className="min-w-0 flex-1 truncate font-semibold">{name}</p>
          : <input value={item.title} placeholder={linkLabel({ url: item.url, title: "" })} aria-label={T("Nombre del link")}
              onChange={(e) => upd({ title: e.target.value })}
              className="min-w-0 flex-1 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-ink-3" />}
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" title={T("Abrir en otra pestaña")} aria-label={T("Abrir en otra pestaña")}
            className="focus-ring rounded p-1 text-ink-3 hover:text-accent print:hidden"><ExternalLink size={14} aria-hidden /></a>
        )}
        {!readOnly && (
          <button type="button" onClick={remove} title={T("Quitar link")} aria-label={T("Quitar link")}
            className="focus-ring rounded p-1 text-ink-3 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:text-bad focus-visible:opacity-100 [@media(hover:none)]:opacity-100 print:hidden">
            <Trash2 size={13} aria-hidden />
          </button>
        )}
      </header>

      <div className="bg-paper">
        {pv.frame ? (
          <>
            <iframe src={pv.frame} title={name} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
              className="block aspect-[16/10] w-full border-0 print:hidden" />
            {pv.source === "claude" && (
              <p className="px-3 py-1.5 text-[11px] text-ink-3 print:hidden">
                {T("¿No carga? En Claude, agrega {host} a los dominios permitidos del artifact.", { host: window.location.host })}
              </p>
            )}
          </>
        ) : item.image ? (
          <figure className="relative">
            <img src={item.image} alt={T("Captura de {name}", { name })} className="block aspect-[16/10] w-full object-cover object-top" />
            {!readOnly && (
              <button type="button" onClick={() => upd({ image: undefined })} title={T("Quitar captura")} aria-label={T("Quitar captura")}
                className="focus-ring absolute top-2 right-2 rounded bg-surface/90 p-1 text-bad opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 print:hidden">
                <X size={13} aria-hidden />
              </button>
            )}
          </figure>
        ) : (
          <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-[13px] leading-snug text-ink-3">{T(NO_PREVIEW[pv.source])}</p>
            {!readOnly && <div className="shrink-0 sm:w-48 print:hidden"><ImageDrop compact value={null} onChange={(u) => u && upd({ image: u })} label={T("Subir captura")} /></div>}
          </div>
        )}
      </div>

      <div className="px-3 py-2">
        <p className="truncate text-[11px] text-ink-3 print:whitespace-normal print:break-all">{item.url}</p>
        {readOnly ? (item.note && <p className="mt-1 text-[14px] leading-relaxed whitespace-pre-line">{item.note}</p>)
          : <AutoText value={item.note} onChange={(v) => upd({ note: v })} placeholder={T("Qué deben ver o probar aquí…")} minRows={1} className="mt-1" />}
      </div>
    </article>
  );
}
