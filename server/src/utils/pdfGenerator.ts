import fs from 'fs';
import path from 'path';

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

/**
 * Generates a valid, standards-compliant single-page PDF document in pure JS
 * so catalog and certificate downloads serve real downloadable PDF files.
 */
export function writeSimplePdf(
  filePath: string,
  title: string,
  subtitle: string,
  lines: string[]
): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const streamParts: string[] = [
    // Deep charcoal header bar
    '0.063 0.094 0.125 rg',
    '0 742 612 50 re f',
    // Safety gold accent line
    '0.961 0.722 0.125 rg',
    '0 736 612 6 re f',
    // Header text
    'BT',
    '/F2 18 Tf',
    '1 1 1 rg',
    '48 760 Td',
    `(${escapePdfText('WGM SAFETY SUPPLIES')}) Tj`,
    'ET',
    // Main title
    'BT',
    '/F2 22 Tf',
    '0.063 0.094 0.125 rg',
    '48 688 Td',
    `(${escapePdfText(title)}) Tj`,
    'ET',
    // Subtitle
    'BT',
    '/F1 12 Tf',
    '0.090 0.302 0.510 rg',
    '48 664 Td',
    `(${escapePdfText(subtitle)}) Tj`,
    'ET',
    // Horizontal rule
    '0.82 0.84 0.87 RG',
    '0.75 w',
    '48 648 m 564 648 l S',
  ];

  let y = 620;
  for (const line of lines) {
    if (y < 72) break;
    streamParts.push(
      'BT',
      '/F1 10.5 Tf',
      '0.16 0.20 0.25 rg',
      `48 ${y} Td`,
      `(${escapePdfText(line)}) Tj`,
      'ET'
    );
    y -= 20;
  }

  // Footer
  streamParts.push(
    '0.82 0.84 0.87 RG',
    '48 56 m 564 56 l S',
    'BT',
    '/F1 8.5 Tf',
    '0.42 0.46 0.50 rg',
    '48 38 Td',
    `(${escapePdfText('WGM Safety Supplies | 13 KM Wazirabad Road, Sialkot, Pakistan | info@zenthent.com | Sample document pending client-verified upload')}) Tj`,
    'ET'
  );

  const streamContent = streamParts.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  fs.writeFileSync(filePath, Buffer.from(pdf, 'utf8'));
}
