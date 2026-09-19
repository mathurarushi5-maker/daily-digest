import PptxGenJS from "pptxgenjs";
import { store } from "../store/store.js";
import { renderDeliveryBarImage, renderProgressDonutImage } from "./reportCharts.js";
import { getEffectiveStatus } from "./format.js";
import { computeReportKpis, STATUS_COLORS } from "./reportData.js";
import type { Project } from "../types.js";
import type { GenerateReportOptions } from "./generateReport.js";

const ACCENT = "1F4D34";
const INK = "1F2E22";
const MUTED = "5B6B60";
const MINT = "EEF6EF";
const LINE = "D7E3DA";

/** Strips the leading "#" from a CSS hex color, since pptxgenjs expects bare hex. */
function hex(color: string): string {
  return color.replace("#", "");
}

function addFooter(slide: PptxGenJS.Slide, pageLabel: string): void {
  slide.addText(pageLabel, {
    x: 0.4,
    y: 5.3,
    w: 9,
    h: 0.25,
    fontSize: 8,
    color: MUTED,
    align: "left",
  });
}

function addSectionTitle(slide: PptxGenJS.Slide, title: string): void {
  slide.addText(title, {
    x: 0.4,
    y: 0.3,
    w: 9,
    h: 0.5,
    fontSize: 20,
    bold: true,
    color: INK,
    fontFace: "Arial",
  });
  slide.addShape("line", {
    x: 0.4,
    y: 0.85,
    w: 9.2,
    h: 0,
    line: { color: LINE, width: 1 },
  });
}

/** One project's status/progress rendered as native pptx shapes (no image). */
function addProjectRow(slide: PptxGenJS.Slide, project: Project, y: number): void {
  const status = getEffectiveStatus(project);
  const color = hex(STATUS_COLORS[status]);

  slide.addText(project.name, { x: 0.4, y, w: 5.5, h: 0.3, fontSize: 13, bold: true, color: INK, fontFace: "Arial" });
  slide.addText(`Due ${project.dueDate}`, {
    x: 6.6,
    y,
    w: 2,
    h: 0.3,
    fontSize: 9,
    color: MUTED,
    align: "right",
    fontFace: "Arial",
  });
  slide.addShape("roundRect", {
    x: 8.65,
    y: y + 0.03,
    w: 0.95,
    h: 0.24,
    rectRadius: 0.06,
    fill: { color },
    line: { type: "none" },
  });
  slide.addText(status, {
    x: 8.65,
    y: y + 0.03,
    w: 0.95,
    h: 0.24,
    fontSize: 8,
    color: "FFFFFF",
    align: "center",
    fontFace: "Arial",
  });

  const barY = y + 0.32;
  const barW = 9.2;
  slide.addShape("roundRect", {
    x: 0.4,
    y: barY,
    w: barW,
    h: 0.14,
    rectRadius: 0.03,
    fill: { color: LINE },
    line: { type: "none" },
  });
  const filled = Math.max(0.1, (barW * Math.min(100, Math.max(0, project.progress))) / 100);
  slide.addShape("roundRect", {
    x: 0.4,
    y: barY,
    w: filled,
    h: 0.14,
    rectRadius: 0.03,
    fill: { color },
    line: { type: "none" },
  });

  slide.addText(`${project.designLead} · ${project.phase} · ${project.progress}%`, {
    x: 0.4,
    y: barY + 0.2,
    w: 9.2,
    h: 0.25,
    fontSize: 9,
    color: MUTED,
    fontFace: "Arial",
  });
}

/**
 * Builds and downloads an editable PPTX review deck mirroring the PDF report's
 * "at a glance" KPIs, charts, and project rows — kept intentionally shorter
 * and more visual than the PDF since a slide deck is presented, not read.
 */
export async function generateReportPptx(options: GenerateReportOptions): Promise<void> {
  const { period, periodType, periodTypeLabel, achievements } = options;
  const data = store.data;
  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "DD_WIDE", width: 10, height: 5.63 });
  pptx.layout = "DD_WIDE";

  // --- Cover slide ---
  const cover = pptx.addSlide();
  cover.background = { color: ACCENT };
  cover.addText("DAILY DIGEST", { x: 0.5, y: 0.9, w: 9, h: 0.4, fontSize: 13, color: "FFFFFF", fontFace: "Arial" });
  cover.addText("Design review report", {
    x: 0.5,
    y: 1.35,
    w: 9,
    h: 0.8,
    fontSize: 32,
    bold: true,
    color: "FFFFFF",
    fontFace: "Arial",
  });
  cover.addText(`${periodTypeLabel} · ${period.label}`, {
    x: 0.5,
    y: 2.15,
    w: 9,
    h: 0.4,
    fontSize: 15,
    color: "CFE3D6",
    fontFace: "Arial",
  });
  cover.addText(data.profile.name || "Daily Digest user", {
    x: 0.5,
    y: 4.55,
    w: 9,
    h: 0.3,
    fontSize: 12,
    color: "FFFFFF",
    fontFace: "Arial",
  });
  cover.addText(data.profile.designation || "", {
    x: 0.5,
    y: 4.85,
    w: 9,
    h: 0.3,
    fontSize: 10,
    color: "CFE3D6",
    fontFace: "Arial",
  });

  // --- At a glance: KPI chips + charts ---
  const kpis = computeReportKpis(period, periodType);
  const glance = pptx.addSlide();
  addSectionTitle(glance, "At a glance");
  addFooter(glance, `${periodTypeLabel} · ${period.label}`);

  const chipGap = 0.15;
  const chipW = (9.2 - chipGap * (kpis.chips.length - 1)) / kpis.chips.length;
  kpis.chips.forEach((chip, i) => {
    const x = 0.4 + i * (chipW + chipGap);
    glance.addShape("roundRect", {
      x,
      y: 1.05,
      w: chipW,
      h: 1,
      rectRadius: 0.06,
      fill: { color: MINT },
      line: { type: "none" },
    });
    glance.addText(chip.value, {
      x: x + 0.08,
      y: 1.15,
      w: chipW - 0.16,
      h: 0.45,
      fontSize: 15,
      bold: true,
      color: ACCENT,
      fontFace: "Arial",
    });
    glance.addText(chip.label, {
      x: x + 0.08,
      y: 1.6,
      w: chipW - 0.16,
      h: 0.4,
      fontSize: 8,
      color: MUTED,
      fontFace: "Arial",
    });
  });

  const donutImg = renderProgressDonutImage(kpis.breakdown.completed, kpis.breakdown.ongoing, kpis.breakdown.atRisk);
  const barImg = renderDeliveryBarImage(kpis.deliveryBucket, kpis.deliveryLabel);
  const chartsY = 2.35;
  const donutW = 3.9;
  const donutH = (210 / 320) * donutW;
  const barX = 0.4 + donutW + 0.3;
  const barW = 9.2 - donutW - 0.3;
  const barH = (220 / 520) * barW;

  if (donutImg) glance.addImage({ data: donutImg, x: 0.4, y: chartsY, w: donutW, h: donutH });
  if (barImg) glance.addImage({ data: barImg, x: barX, y: chartsY, w: barW, h: barH });

  // --- Projects: one visual row per active project, spilling onto extra slides as needed ---
  const rowsPerSlide = 6;
  const chunks: Project[][] = [];
  for (let i = 0; i < kpis.activeProjects.length; i += rowsPerSlide) {
    chunks.push(kpis.activeProjects.slice(i, i + rowsPerSlide));
  }
  if (chunks.length === 0) chunks.push([]);

  chunks.forEach((chunk, chunkIndex) => {
    const slide = pptx.addSlide();
    addSectionTitle(slide, chunkIndex === 0 ? "Projects" : "Projects (continued)");
    addFooter(slide, `${periodTypeLabel} · ${period.label}`);
    if (chunk.length > 0) {
      chunk.forEach((project, i) => addProjectRow(slide, project, 1.05 + i * 0.72));
    } else {
      slide.addText("No projects had activity in this period.", {
        x: 0.4,
        y: 1.05,
        w: 9.2,
        h: 0.4,
        fontSize: 11,
        color: MUTED,
        fontFace: "Arial",
      });
    }
  });

  // --- Highlights ---
  const highlightLines = achievements
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const highlights = pptx.addSlide();
  addSectionTitle(highlights, "Highlights");
  addFooter(highlights, `${periodTypeLabel} · ${period.label}`);
  if (highlightLines.length > 0) {
    highlights.addText(
      highlightLines.map((line) => ({ text: line, options: { bullet: true, breakLine: true } })),
      { x: 0.4, y: 1.1, w: 9.2, h: 4, fontSize: 13, color: INK, fontFace: "Arial", valign: "top" }
    );
  } else {
    highlights.addText("No highlights added for this report.", {
      x: 0.4,
      y: 1.1,
      w: 9.2,
      h: 0.4,
      fontSize: 11,
      color: MUTED,
      fontFace: "Arial",
    });
  }

  const fileSafePeriod = period.label.replace(/[^\w\- ]/g, "").replace(/\s+/g, "-");
  await pptx.writeFile({ fileName: `daily-digest-report-${fileSafePeriod}.pptx` });
}
