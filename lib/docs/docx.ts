import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx'
import { LOGO_MARK_JPEG_BASE64 } from '@/lib/brand/logo-mark'
import { cellText, type BizDoc } from '@/lib/docs/model'

const GREEN = '1E4D3A'
const MUTED = '5C6B63'
const LINE = 'DCE6DF'
const ZEBRA = 'F6F9F7'
const FONT = 'Calibri'

const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const NO_BORDERS = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }
const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE }
const BOX_BORDERS = { top: thin, bottom: thin, left: thin, right: thin }

function run(text: string, opts: { bold?: boolean; size?: number; color?: string; allCaps?: boolean } = {}) {
  return new TextRun({ text, font: FONT, bold: opts.bold, size: opts.size ?? 19, color: opts.color, allCaps: opts.allCaps })
}

function p(children: TextRun[] | string, opts: { align?: (typeof AlignmentType)[keyof typeof AlignmentType]; after?: number; before?: number } = {}) {
  return new Paragraph({
    children: typeof children === 'string' ? [run(children)] : children,
    alignment: opts.align,
    spacing: { after: opts.after ?? 40, before: opts.before ?? 0 },
  })
}

function boxCell(title: string, lines: Paragraph[], widthPct: number) {
  return new TableCell({
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    borders: BOX_BORDERS,
    margins: { top: 120, bottom: 120, left: 160, right: 160 },
    children: [p([run(title, { bold: true, size: 15, color: GREEN, allCaps: true })], { after: 80 }), ...lines],
  })
}

export async function renderBizDocDocx(doc: BizDoc): Promise<Buffer> {
  const logo = Buffer.from(LOGO_MARK_JPEG_BASE64, 'base64')
  const totalWidth = doc.columns.reduce((a, c) => a + c.width, 0)

  // ── Header: logo + company | title + meta ──
  const header = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 14, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            verticalAlign: VerticalAlign.TOP,
            children: [new Paragraph({ children: [new ImageRun({ type: 'jpg', data: logo, transformation: { width: 78, height: 64 } })] })],
          }),
          new TableCell({
            width: { size: 46, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [
              p([run(doc.company.name.toUpperCase(), { bold: true, size: 30, color: GREEN })], { after: 20 }),
              ...(doc.company.legalName && doc.company.legalName !== doc.company.name ? [p([run(doc.company.legalName, { size: 17, color: MUTED })])] : []),
              ...doc.company.lines.map((l) => p([run(l, { size: 17, color: MUTED })], { after: 0 })),
              ...(doc.company.kraPin ? [p([run('KRA PIN: ', { size: 17 }), run(doc.company.kraPin, { size: 17, bold: true })], { before: 40 })] : []),
            ],
          }),
          new TableCell({
            width: { size: 40, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [
              p([run(doc.title, { bold: true, size: 34 })], { align: AlignmentType.RIGHT, after: 80 }),
              ...doc.meta.map((m) => p([run(`${m.label}  `, { size: 18, color: MUTED }), run(m.value, { size: 18, bold: true })], { align: AlignmentType.RIGHT, after: 20 })),
            ],
          }),
        ],
      }),
    ],
  })

  // ── Party + side boxes ──
  const partyLines = [p([run(doc.party.name, { bold: true, size: 21 })]), ...doc.party.lines.map((l) => p([run(l, { color: MUTED })], { after: 0 }))]
  const boxesRow = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          boxCell(doc.party.title, partyLines, doc.side ? 50 : 100),
          ...(doc.side
            ? [
                boxCell(
                  doc.side.title,
                  doc.side.rows.map((r) => p([run(`${r.label}:  `, { color: MUTED }), run(r.value, { bold: true })], { after: 20 })),
                  50,
                ),
              ]
            : []),
        ],
      }),
    ],
  })

  // ── Line items ──
  const headRow = new TableRow({
    tableHeader: true,
    children: doc.columns.map(
      (c) =>
        new TableCell({
          width: { size: (c.width / totalWidth) * 100, type: WidthType.PERCENTAGE },
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: GREEN },
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          borders: BOX_BORDERS,
          children: [p([run(c.label.toUpperCase(), { bold: true, size: 15, color: 'FFFFFF' })], { align: c.align === 'right' ? AlignmentType.RIGHT : c.align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT, after: 0 })],
        }),
    ),
  })
  const bodyRows =
    doc.rows.length > 0
      ? doc.rows.map(
          (row, i) =>
            new TableRow({
              cantSplit: true,
              children: doc.columns.map(
                (c, ci) =>
                  new TableCell({
                    width: { size: (c.width / totalWidth) * 100, type: WidthType.PERCENTAGE },
                    shading: i % 2 === 1 ? { type: ShadingType.CLEAR, color: 'auto', fill: ZEBRA } : undefined,
                    margins: { top: 70, bottom: 70, left: 100, right: 100 },
                    borders: BOX_BORDERS,
                    children: [
                      p([run(cellText(c, row[c.key]), { bold: ci === doc.columns.length - 1, color: c.key === '#' ? MUTED : undefined })], {
                        align: c.align === 'right' ? AlignmentType.RIGHT : c.align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT,
                        after: 0,
                      }),
                    ],
                  }),
              ),
            }),
        )
      : [
          new TableRow({
            children: [
              new TableCell({
                columnSpan: doc.columns.length,
                borders: BOX_BORDERS,
                margins: { top: 100, bottom: 100, left: 100, right: 100 },
                children: [p([run(doc.emptyText ?? 'No lines.', { color: MUTED })])],
              }),
            ],
          }),
        ]
  const items = new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED, rows: [headRow, ...bodyRows] })

  // ── Totals (right aligned) ──
  const totals = doc.totals.length
    ? new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        layout: TableLayoutType.FIXED,
        rows: doc.totals.map(
          (t) =>
            new TableRow({
              children: [
                new TableCell({ width: { size: 58, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, children: [p('')] }),
                new TableCell({
                  width: { size: 22, type: WidthType.PERCENTAGE },
                  borders: NO_BORDERS,
                  shading: t.strong ? { type: ShadingType.CLEAR, color: 'auto', fill: GREEN } : undefined,
                  margins: { top: 60, bottom: 60, left: 120, right: 60 },
                  children: [p([run(t.label, { bold: t.strong, color: t.strong ? 'FFFFFF' : MUTED })], { after: 0 })],
                }),
                new TableCell({
                  width: { size: 20, type: WidthType.PERCENTAGE },
                  borders: NO_BORDERS,
                  shading: t.strong ? { type: ShadingType.CLEAR, color: 'auto', fill: GREEN } : undefined,
                  margins: { top: 60, bottom: 60, left: 60, right: 120 },
                  children: [p([run(t.value, { bold: t.strong, color: t.strong ? 'FFFFFF' : undefined })], { align: AlignmentType.RIGHT, after: 0 })],
                }),
              ],
            }),
        ),
      })
    : null

  const infoBoxes = doc.boxes.length
    ? new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: doc.boxes.map((b) =>
              boxCell(
                b.title,
                b.lines.map((l) => p(l, { after: 20 })),
                100 / doc.boxes.length,
              ),
            ),
          }),
        ],
      })
    : null

  const signatures = doc.signatures?.length
    ? new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        layout: TableLayoutType.FIXED,
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: doc.signatures.map((sg) =>
              boxCell(
                sg.title,
                [
                  p([run(`Name: ${sg.name ?? '______________________'}`)], { after: 200 }),
                  p([run('Signature: ______________________')], { after: 200 }),
                  p([run('Date: ____________')], { after: 40 }),
                ],
                100 / doc.signatures!.length,
              ),
            ),
          }),
        ],
      })
    : null

  const spacer = (pts = 200) => new Paragraph({ spacing: { after: pts } })

  const document = new Document({
    creator: doc.company.legalName,
    title: `${doc.title} ${doc.number}`,
    description: `${doc.title} ${doc.number} — ${doc.party.name}`,
    styles: { default: { document: { run: { font: FONT, size: 19 } } } },
    sections: [
      {
        properties: { page: { margin: { top: 720, bottom: 900, left: 720, right: 720 } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                border: { top: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 4 } },
                children: [
                  run(`${doc.footer}    ·    Page `, { size: 15, color: MUTED }),
                  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 15, color: MUTED }),
                  run(' of ', { size: 15, color: MUTED }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 15, color: MUTED }),
                ],
              }),
            ],
          }),
        },
        children: [
          header,
          new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GREEN, space: 1 } }, spacing: { after: 200 } }),
          boxesRow,
          spacer(),
          items,
          spacer(120),
          ...(totals ? [totals, spacer()] : []),
          ...(infoBoxes ? [infoBoxes, spacer()] : []),
          ...(doc.notes ? [p([run('NOTES', { bold: true, size: 15, color: GREEN })]), p([run(doc.notes, { color: MUTED })], { after: 200 })] : []),
          ...(signatures ? [signatures] : []),
        ],
      },
    ],
  })
  return Buffer.from(await Packer.toBuffer(document))
}
