import { jsPDF } from "jspdf";
import { store } from "../store/store.js";
import type { ReportPeriodOption, ReportPeriodType } from "./reportPeriods.js";
import { renderCircularPhotoImage, renderDeliveryBarImage, renderProgressDonutImage } from "./reportCharts.js";
import { getEffectiveStatus } from "./format.js";
import { computeReportKpis, STATUS_COLORS } from "./reportData.js";
import type { Project } from "../types.js";

export interface GenerateReportOptions {
  period: ReportPeriodOption;
  periodType: ReportPeriodType;
  periodTypeLabel: string;
  /** Free-text highlights, one per line. */
  achievements: string;
}

const INK = "#1f2e22";
const MUTED = "#5b6b60";
const ACCENT = "#1f4d34";
const MINT = "#eef6ef";
const LINE = "#d7e3da";

function addHeaderFooter(doc: jsPDF, pageLabel: string): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFillColor(ACCENT);
  doc.rect(0, 0, pageWidth, 12, "F");
  doc.setFontSize(9);
  doc.setTextColor("#ffffff");
  doc.text("Daily Digest — Design review report", 14, 8);
  doc.text(pageLabel, pageWidth - 14, 8, { align: "right" });

  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  doc.text(
    `Generated ${new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}`,
    14,
    pageHeight - 8
  );
  doc.text(String(doc.getNumberOfPages()), pageWidth - 14, pageHeight - 8, { align: "right" });
}

function sectionTitle(doc: jsPDF, title: string, y: number): number {
  doc.setFontSize(14);
  doc.setTextColor(INK);
  doc.setFont("helvetica", "bold");
  doc.text(title, 14, y);
  doc.setFont("helvetica", "normal");
  doc.setDrawColor(LINE);
  doc.line(14, y + 3, doc.internal.pageSize.getWidth() - 14, y + 3);
  return y + 12;
}

function statBlock(
  doc: jsPDF,
  items: { label: string; value: string }[],
  y: number
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const gap = 6;
  const boxWidth = (pageWidth - margin * 2 - gap * (items.length - 1)) / items.length;
  const boxHeight = 24;

  items.forEach((item, i) => {
    const x = margin + i * (boxWidth + gap);
    doc.setFillColor(MINT);
    doc.roundedRect(x, y, boxWidth, boxHeight, 3, 3, "F");
    doc.setFontSize(13);
    doc.setTextColor(ACCENT);
    doc.setFont("helvetica", "bold");
    doc.text(item.value, x + 5, y + 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(MUTED);
    const labelLines = doc.splitTextToSize(item.label, boxWidth - 10);
    doc.text(labelLines, x + 5, y + 18);
  });

  return y + boxHeight + 10;
}

/** Compact visual row for a project: name, status pill, due date, and a colored progress bar. */
function projectProgressRow(doc: jsPDF, project: Project, y: number): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const barWidth = pageWidth - margin * 2;
  const status = getEffectiveStatus(project);
  const color = STATUS_COLORS[status];

  doc.setFontSize(10.5);
  doc.setTextColor(INK);
  doc.setFont("helvetica", "bold");
  doc.text(project.name, margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(MUTED);
  doc.text(`Due ${project.dueDate}`, pageWidth - margin, y, { align: "right" });

  const pillY = y + 3;
  const pillWidth = doc.getTextWidth(status) + 8;
  doc.setFillColor(color);
  doc.roundedRect(pageWidth - margin - pillWidth, pillY, pillWidth, 6, 3, 3, "F");
  doc.setFontSize(7.5);
  doc.setTextColor("#ffffff");
  doc.text(status, pageWidth - margin - pillWidth / 2, pillY + 4.3, { align: "center" });

  const barY = y + 7;
  doc.setFillColor(LINE);
  doc.roundedRect(margin, barY, barWidth, 4, 2, 2, "F");
  doc.setFillColor(color);
  const filled = Math.max(4, (barWidth * Math.min(100, Math.max(0, project.progress))) / 100);
  doc.roundedRect(margin, barY, filled, 4, 2, 2, "F");

  doc.setFontSize(8);
  doc.setTextColor(MUTED);
  doc.text(`${project.designLead} · ${project.phase} · ${project.progress}%`, margin, barY + 9);

  return barY + 16;
}

/**
 * Builds and downloads a PDF review report summarizing projects, delivery, time,
 * reviews, and tickets for the selected period, plus optional user-entered highlights.
 */
export async function generateReportPdf(options: GenerateReportOptions): Promise<void> {
  const { period, periodType, periodTypeLabel, achievements } = options;
  const data = store.data;
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // --- Cover page ---
  doc.setFillColor(ACCENT);
  doc.rect(0, 0, pageWidth, doc.internal.pageSize.getHeight(), "F");
  doc.setTextColor("#ffffff");
  doc.setFontSize(11);
  doc.text("DAILY DIGEST", 14, 30);
  doc.setFontSize(26);
  doc.setFont("helvetica", "bold");
  doc.text("Design review report", 14, 45);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.text(`${periodTypeLabel} · ${period.label}`, 14, 58);

  let profileTextX = 14;
  if (data.profile.avatarPhoto) {
    const photoImg = await renderCircularPhotoImage(data.profile.avatarPhoto, ACCENT);
    if (photoImg) {
      doc.addImage(photoImg, "JPEG", 14, 74, 20, 20);
      profileTextX = 40;
    }
  }

  doc.setFontSize(11);
  doc.text(data.profile.name || "Daily Digest user", profileTextX, 85);
  doc.setFontSize(10);
  doc.setTextColor("#cfe3d6");
  doc.text(data.profile.designation || "", profileTextX, 92);

  doc.setFontSize(9);
  doc.text(
    `Generated on ${new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}`,
    14,
    doc.internal.pageSize.getHeight() - 20
  );

  // --- At a glance (KPI chips + charts, minimal text) ---
  doc.addPage();
  addHeaderFooter(doc, `${periodTypeLabel} · ${period.label}`);
  let y = 24;
  y = sectionTitle(doc, "At a glance", y);

  const kpis = computeReportKpis(period, periodType);
  const { activeProjects, breakdown } = kpis;

  y = statBlock(doc, kpis.chips, y);
  y += 4;

  const donutImg = renderProgressDonutImage(breakdown.completed, breakdown.ongoing, breakdown.atRisk);
  const chartGap = 10;
  const donutWidth = (pageWidth - 28 - chartGap) * 0.36;
  const donutHeight = (210 / 320) * donutWidth;
  const barChartX = 14 + donutWidth + chartGap;
  const barChartWidth = pageWidth - 14 - barChartX;
  const barChartHeight = (220 / 520) * barChartWidth;
  const chartsHeight = Math.max(donutHeight, barChartHeight);

  if (donutImg) doc.addImage(donutImg, "JPEG", 14, y, donutWidth, donutHeight);
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text("Project status", 14 + donutWidth / 2, y + donutHeight + 6, { align: "center" });

  // The delivery buckets are rolling recent-trend snapshots (not dated per
  // project/task), so pick the granularity that best matches the report
  // cadence rather than reusing the same bucket for every cadence.
  const barImg = renderDeliveryBarImage(kpis.deliveryBucket, kpis.deliveryLabel);
  if (barImg) doc.addImage(barImg, "JPEG", barChartX, y, barChartWidth, barChartHeight);

  y += chartsHeight + 14;

  if (y > 230) {
    doc.addPage();
    addHeaderFooter(doc, `${periodTypeLabel} · ${period.label}`);
    y = 24;
  }

  // --- Projects (compact visual progress rows, not a dense table) ---
  y = sectionTitle(doc, "Projects", y);
  if (activeProjects.length > 0) {
    for (const project of activeProjects) {
      if (y > 275) {
        doc.addPage();
        addHeaderFooter(doc, `${periodTypeLabel} · ${period.label}`);
        y = 24;
      }
      y = projectProgressRow(doc, project, y);
    }
  } else {
    doc.setFontSize(10);
    doc.setTextColor(MUTED);
    doc.text("No projects had activity in this period.", 14, y);
    y += 10;
  }

  if (y > 250) {
    doc.addPage();
    addHeaderFooter(doc, `${periodTypeLabel} · ${period.label}`);
    y = 24;
  }

  // --- Key achievements / highlights ---
  y = sectionTitle(doc, "Highlights", y);
  const highlightLines = achievements
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (highlightLines.length > 0) {
    doc.setFontSize(10);
    doc.setTextColor(INK);
    for (const line of highlightLines) {
      const wrapped = doc.splitTextToSize(`•  ${line}`, pageWidth - 28);
      doc.text(wrapped, 14, y);
      y += wrapped.length * 5.5 + 2;
    }
  } else {
    doc.setFontSize(10);
    doc.setTextColor(MUTED);
    doc.text("No highlights added for this report.", 14, y);
  }

  const fileSafePeriod = period.label.replace(/[^\w\- ]/g, "").replace(/\s+/g, "-");
  doc.save(`daily-digest-report-${fileSafePeriod}.pdf`);
}
