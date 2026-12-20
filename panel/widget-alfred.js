// Widget del Panel de Alfred para Scriptable (iPhone).
// 1. Instala Scriptable, crea un script nuevo y pega todo este código.
// 2. Añade un widget de Scriptable (pequeño o mediano) a la pantalla de inicio.
// 3. Mantén pulsado el widget → Editar → Script: este · Parameter: la dirección
//    widget.json que aparece en Ajustes del panel (requiere la sincronización).

const URL_DATOS = args.widgetParameter || "";
const C = { bg1: "#0e1626", bg2: "#070b14", text: "#eef2f8", text2: "#9aa7bd", blue: "#338ced", aqua: "#00a888", orange: "#e76624", good: "#53c556", bad: "#f08a8a", warn: "#fbb315", crit: "#dc3c3d" };
const eur = v => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);
const hm = h => h == null ? "—" : `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

async function datos() {
  const fm = FileManager.local(), cache = fm.joinPath(fm.documentsDirectory(), "alfred-widget.json");
  try {
    const r = new Request(URL_DATOS + "?t=" + Date.now()); r.timeoutInterval = 10;
    const j = await r.loadJSON(); fm.writeString(cache, JSON.stringify(j)); return j;
  } catch (e) { return fm.fileExists(cache) ? JSON.parse(fm.readString(cache)) : null; }
}

function spark(vals, w, h, color) {
  const ctx = new DrawContext(); ctx.size = new Size(w, h); ctx.opaque = false; ctx.respectScreenScale = true;
  if (!vals || vals.length < 2) return ctx.getImage();
  const mn = Math.min(...vals), mx = Math.max(...vals), X = i => i / (vals.length - 1) * w, Y = v => h - 3 - (h - 6) * ((v - mn) / ((mx - mn) || 1));
  const p = new Path(); vals.forEach((v, i) => i ? p.addLine(new Point(X(i), Y(v))) : p.move(new Point(X(i), Y(v))));
  ctx.addPath(p); ctx.setStrokeColor(new Color(color)); ctx.setLineWidth(2.5); ctx.strokePath();
  return ctx.getImage();
}

function bar(frac, w, color) {
  const ctx = new DrawContext(); ctx.size = new Size(w, 6); ctx.opaque = false; ctx.respectScreenScale = true;
  const bg = new Path(); bg.addRoundedRect(new Rect(0, 0, w, 6), 3, 3); ctx.addPath(bg); ctx.setFillColor(new Color("#ffffff", 0.1)); ctx.fillPath();
  const fg = new Path(); fg.addRoundedRect(new Rect(0, 0, Math.max(6, w * Math.min(1, frac)), 6), 3, 3); ctx.addPath(fg); ctx.setFillColor(new Color(color)); ctx.fillPath();
  return ctx.getImage();
}

function txt(stack, s, size, color, weight = "regular") {
  const t = stack.addText(s); t.textColor = new Color(color);
  t.font = weight === "bold" ? Font.boldSystemFont(size) : weight === "semibold" ? Font.semiboldSystemFont(size) : Font.systemFont(size);
  t.lineLimit = 1; t.minimumScaleFactor = 0.6; return t;
}

async function main() {
  const d = await datos();
  const w = new ListWidget(); const g = new LinearGradient();
  g.colors = [new Color(C.bg1), new Color(C.bg2)]; g.locations = [0, 1]; w.backgroundGradient = g;
  w.setPadding(14, 14, 14, 14);
  if (!d) { txt(w, "Panel", 14, C.text, "bold"); w.addSpacer(6); txt(w, URL_DATOS ? "Sin conexión" : "Pon la dirección widget.json en Parameter", 12, C.text2); return w; }
  w.url = d.url;
  const fam = config.widgetFamily || "medium";

  const left = fam === "small" ? w.addStack() : null;
  const row = fam === "small" ? null : w.addStack();
  const colA = (left || row).addStack(); colA.layoutVertically();
  txt(colA, "PATRIMONIO", 10, C.text2, "semibold");
  txt(colA, eur(d.netWorth), fam === "small" ? 22 : 26, C.text, "bold");
  const up = d.netWorth30 >= 0;
  txt(colA, `${up ? "▲" : "▼"} ${eur(Math.abs(d.netWorth30))} · 30 d`, 11, up ? C.good : C.bad, "semibold");
  colA.addSpacer(6);
  colA.addImage(spark(d.spark, fam === "small" ? 130 : 150, 30, C.blue));
  colA.addSpacer(6);
  txt(colA, `Gasto mes ${eur(d.monthSpent)}${d.budget ? " / " + eur(d.budget) : ""}`, 10.5, C.text2);
  if (d.budget) { colA.addSpacer(3); colA.addImage(bar(d.monthSpent / d.budget, fam === "small" ? 130 : 150, d.monthSpent > d.budget ? C.crit : C.orange)); }

  if (row) {
    row.addSpacer(16);
    const colB = row.addStack(); colB.layoutVertically();
    const rc = d.recovery, rcol = rc == null ? C.text2 : rc >= 75 ? C.good : rc >= 50 ? C.warn : C.crit;
    txt(colB, "RECUPERACIÓN", 10, C.text2, "semibold");
    txt(colB, rc == null ? "—" : `${rc}`, 26, rcol, "bold");
    colB.addSpacer(4);
    txt(colB, `🌙 ${hm(d.sleep)}`, 12, C.text, "semibold");
    txt(colB, `❤️ ${d.rhr ?? "—"} lpm · VFC ${d.hrv ?? "—"}`, 11, C.text2);
    txt(colB, `👟 ${d.steps != null ? d.steps.toLocaleString("es-ES") : "—"} pasos`, 11, C.text2);
  }
  w.addSpacer();
  const f = new Date(d.updated);
  txt(w, `Actualizado ${f.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`, 9, "#6b7891");
  w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  return w;
}

const widget = await main();
if (config.runsInWidget) Script.setWidget(widget); else await widget.presentMedium();
Script.complete();
