import type { DeliveryPoint } from "../types.js";

const CHART_COMPLETED = "#2f6f52";
const CHART_ONGOING = "#d9a441";
const CHART_AT_RISK = "#c1503f";
const TRACK = "#d7e3da";
const INK = "#16281d";
const MUTED = "#5c6e63";

/**
 * Renders an off-screen canvas at 2x scale for crisp PDF embedding, returning a JPEG
 * data URL. JPEG (not PNG) keeps the embedded file size small — jsPDF embeds PNGs
 * as near-raw pixel data, which balloons multi-megapixel canvases into megabytes.
 */
function renderToDataUrl(
  widthPx: number,
  heightPx: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): string {
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = widthPx * scale;
  canvas.height = heightPx * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(scale, scale);
  // Opaque background first — JPEG has no alpha channel.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, widthPx, heightPx);
  draw(ctx, widthPx, heightPx);
  return canvas.toDataURL("image/jpeg", 0.92);
}

/**
 * Draws the overall project progress semicircle (completed / ongoing / at-risk),
 * mirroring the dashboard's <progress-semicircle>. Returns a JPEG data URL.
 */
export function renderProgressDonutImage(completed: number, ongoing: number, atRisk: number): string {
  const width = 320;
  const height = 210;
  return renderToDataUrl(width, height, (ctx, w, h) => {
    const cx = w / 2;
    const cy = 150;
    const radius = 100;
    const lineWidth = 26;
    const total = completed + ongoing + atRisk || 1;

    ctx.lineCap = "round";
    ctx.lineWidth = lineWidth;

    // Track
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI, 0, false);
    ctx.strokeStyle = TRACK;
    ctx.stroke();

    const segments: { value: number; color: string }[] = [
      { value: completed, color: CHART_COMPLETED },
      { value: ongoing, color: CHART_ONGOING },
      { value: atRisk, color: CHART_AT_RISK },
    ];

    let angle = Math.PI;
    for (const seg of segments) {
      if (seg.value <= 0) continue;
      const sweep = (seg.value / total) * Math.PI;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angle, angle + sweep, false);
      ctx.strokeStyle = seg.color;
      ctx.stroke();
      angle += sweep;
    }

    const totalCount = completed + ongoing + atRisk;
    ctx.fillStyle = INK;
    ctx.font = "700 30px 'Adobe Clean', Helvetica, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(totalCount), cx, cy - 12);
    ctx.fillStyle = MUTED;
    ctx.font = "400 13px 'Adobe Clean', Helvetica, Arial, sans-serif";
    ctx.fillText("projects", cx, cy + 8);

    // Legend
    const legend = [
      { label: `Completed · ${completed}`, color: CHART_COMPLETED },
      { label: `Ongoing · ${ongoing}`, color: CHART_ONGOING },
      { label: `Overdue · ${atRisk}`, color: CHART_AT_RISK },
    ];
    const legendY = h - 14;
    ctx.font = "400 13px 'Adobe Clean', Helvetica, Arial, sans-serif";
    const gap = 16;
    const widths = legend.map((l) => ctx.measureText(l.label).width + 16);
    const totalWidth = widths.reduce((s, wd) => s + wd, 0) + gap * (legend.length - 1);
    let x = cx - totalWidth / 2;
    legend.forEach((l, i) => {
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(x + 5, legendY - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.textAlign = "left";
      ctx.fillText(l.label, x + 14, legendY);
      x += widths[i] + gap;
    });
  });
}

/**
 * Draws the "designs delivered" dot-stack chart for a set of points (weekly,
 * monthly, or yearly buckets), mirroring the dashboard's <delivery-chart>: a
 * filled total dot per column plus hollow unit dots stacked beneath it.
 * Returns a JPEG data URL.
 */
export function renderDeliveryBarImage(points: DeliveryPoint[], title: string): string {
  const width = 520;
  const height = 220;

  return renderToDataUrl(width, height, (ctx, w, h) => {
    ctx.font = "700 15px 'Adobe Clean', Helvetica, Arial, sans-serif";
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.fillText(title, 4, 20);

    if (points.length === 0) {
      ctx.font = "400 12px 'Adobe Clean', Helvetica, Arial, sans-serif";
      ctx.fillStyle = MUTED;
      ctx.fillText("No delivery data available.", 4, 44);
      return;
    }

    const totals = points.map((p) => p.design + p.pm + p.engineering);
    const max = Math.max(1, ...totals);
    const maxCircles = 5;
    const unit = Math.max(1, Math.ceil(max / maxCircles));

    const dotRadius = 13;
    const dotGap = 6;
    const chartTop = 44;
    const labelY = h - 12;
    const gap = 14;
    const colWidth = (w - 8 - gap * (points.length - 1)) / points.length;

    points.forEach((p, i) => {
      const total = totals[i];
      const totalCircles = Math.max(1, Math.round(total / unit));
      const hollowCount = totalCircles - 1;
      const cx = 4 + i * (colWidth + gap) + colWidth / 2;

      // Filled total dot.
      let cy = chartTop + dotRadius;
      ctx.fillStyle = i === points.length - 1 ? "#2f6f52" : INK;
      ctx.beginPath();
      ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 11px 'Adobe Clean', Helvetica, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(total), cx, cy + 1);
      ctx.textBaseline = "alphabetic";

      // Hollow unit dots below it.
      for (let d = 0; d < hollowCount; d += 1) {
        cy += dotRadius * 2 + dotGap;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, dotRadius - 1, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = MUTED;
      ctx.font = "400 11px 'Adobe Clean', Helvetica, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.label, cx, labelY);
    });
  });
}

/**
 * Circle-crops a user photo (data URL) onto a square canvas filled with
 * `backgroundColor`, so it blends seamlessly onto a solid-color PDF page.
 * Returns a JPEG data URL, or an empty string if the photo can't be decoded.
 */
export function renderCircularPhotoImage(photoDataUrl: string, backgroundColor: string): Promise<string> {
  return new Promise((resolve) => {
    const size = 200;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve("");
        return;
      }
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = (img.naturalHeight - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      ctx.restore();
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = () => resolve("");
    img.src = photoDataUrl;
  });
}
