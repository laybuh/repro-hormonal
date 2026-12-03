import { APP_NAME } from './app-config';
import { SummaryDoc } from './summary';

const PAGE = { width: 210, height: 297, margin: 20 };
const BODY = { size: 10.5, line: 5.2 };
const DETAIL = { size: 9.5, line: 4.7, indent: 5 };

function forPdf(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[^\t\n\x20-\x7E\xA0-\xFF]/g, '?');
}

export function textDoc(
  title: string,
  subtitle: string,
  blocks: { heading: string; text: string }[],
): SummaryDoc {
  return {
    title,
    range: subtitle,
    sections: blocks
      .filter((block) => block.text.trim())
      .map((block) => ({
        heading: block.heading,
        lines: block.text
          .trim()
          .split('\n')
          .map((line) => ({ text: line.trimEnd() })),
      })),
  };
}

async function fontData(file: string): Promise<string> {
  const response = await fetch(`fonts/${file}`);
  if (!response.ok) throw new Error(`Font ${file} could not be loaded`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

export async function downloadPdf(summary: SummaryDoc, filename: string): Promise<void> {
  const [{ jsPDF }, regular, bold] = await Promise.all([
    import('jspdf'),
    fontData('Outfit-Regular.ttf'),
    fontData('Outfit-SemiBold.ttf'),
  ]);

  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.addFileToVFS('Outfit-Regular.ttf', regular);
  pdf.addFont('Outfit-Regular.ttf', 'Outfit', 'normal');
  pdf.addFileToVFS('Outfit-SemiBold.ttf', bold);
  pdf.addFont('Outfit-SemiBold.ttf', 'Outfit', 'bold');
  const textWidth = PAGE.width - PAGE.margin * 2;
  const bottom = PAGE.height - PAGE.margin;
  let y = PAGE.margin;

  const ensureRoom = (needed: number): void => {
    if (y + needed > bottom) {
      pdf.addPage();
      y = PAGE.margin;
    }
  };

  const write = (text: string, size: number, lineHeight: number, indent = 0): void => {
    if (!text) {
      y += lineHeight;
      return;
    }
    pdf.setFontSize(size);
    const lines: string[] = pdf.splitTextToSize(forPdf(text), textWidth - indent);
    for (const line of lines) {
      ensureRoom(lineHeight);
      pdf.text(line, PAGE.margin + indent, y);
      y += lineHeight;
    }
  };

  pdf.setTextColor(30, 26, 46);

  pdf.setFont('Outfit', 'bold');
  write(summary.title, 20, 9);

  pdf.setFont('Outfit', 'normal');
  pdf.setTextColor(102, 94, 130);
  if (summary.range) write(summary.range, BODY.size, BODY.line);
  y += 4;

  for (const section of summary.sections) {
    ensureRoom(14);
    y += 3;

    if (section.heading) {
      pdf.setFont('Outfit', 'bold');
      pdf.setTextColor(87, 75, 143);
      write(section.heading, 12.5, 6.5);
      y += 1;
    }

    pdf.setFont('Outfit', 'normal');
    for (const line of section.lines) {
      pdf.setTextColor(30, 26, 46);
      if (line.detail) write(line.text, DETAIL.size, DETAIL.line, DETAIL.indent);
      else write(line.text, BODY.size, BODY.line);
    }
  }

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setFont('Outfit', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(102, 94, 130);
    pdf.text(`${APP_NAME}  |  Page ${page} of ${pages}`, PAGE.margin, PAGE.height - 10);
  }

  pdf.save(filename);
}
