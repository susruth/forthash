"""Apply a transparent SAMPLE watermark without changing report pagination."""
from pathlib import Path
from io import BytesIO
import hashlib
import json
import shutil
import subprocess

from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PALETTE = json.loads((ROOT / 'dashboard/lib/report-palette.json').read_text())
TEMP = ROOT / 'tmp/pdfs/forthash-sample'
OUT = ROOT / 'output/pdf'
PUBLIC = ROOT / 'site/public/reports'
POPPLER = shutil.which('pdftoppm') or str(
    Path.home() / '.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/pdftoppm'
)
NAME = 'forthash-sample-audit-report'
OUT.mkdir(parents=True, exist_ok=True)
PUBLIC.mkdir(parents=True, exist_ok=True)
fonts = ROOT / 'site/public/brand/Fonts'
for name, file in [('FH', 'DejaVuSans.ttf'), ('FH-Bold', 'DejaVuSans-Bold.ttf'), ('FH-Mono', 'DejaVuSansMono.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / file)))

source = PdfReader(TEMP / 'workspace-render.pdf')
writer = PdfWriter()
writer.clone_document_from_reader(source)
count = len(writer.pages)
for i, page in enumerate(writer.pages):
    w, h = float(page.mediabox.width), float(page.mediabox.height)
    overlay = BytesIO()
    c = canvas.Canvas(overlay, pagesize=(w, h))
    if i == 0:
        c.setFillColor(PALETTE['slate'])
        c.rect(46, 26, w - 92, 35, fill=1, stroke=0)
        c.setFillColor(PALETTE['ice'])
    else:
        c.setFillColor(PALETTE['ice'])
        c.rect(46, 24, w - 186, 25, fill=1, stroke=0)
        c.setFillColor(PALETTE['steel'])
    c.setFont('FH-Mono', 6.5)
    c.drawString(48, 37, 'FORTHASH / PUBLIC SAMPLE / FICTIONAL ENGAGEMENT')
    if i == 0:
        c.drawRightString(w - 48, 37, f'{i + 1} / {count}')
    # A transparent vector mark stays crisp when zoomed, without obscuring evidence.
    c.saveState()
    c.translate(w / 2, h / 2)
    c.rotate(35)
    watermark_size = min(110, (w - 96) / pdfmetrics.stringWidth('SAMPLE', 'FH-Bold', 1))
    c.setFont('FH-Bold', watermark_size)
    c.setFillColor(PALETTE['ice'] if i == 0 else PALETTE['slate'])
    c.setFillAlpha(0.13 if i == 0 else 0.08)
    c.drawCentredString(0, -watermark_size * 0.35, 'SAMPLE')
    c.restoreState()
    c.save()
    overlay.seek(0)
    page.merge_page(PdfReader(overlay).pages[0])

writer.add_metadata({'/Title': 'FortHash Sample Audit Report - Fictional Sample Vault', '/Author': 'FortHash sample document', '/Subject': 'Public sample. All findings, code, dates and statuses are fictional. No audit or retest was performed.', '/Creator': 'FortHash Audit Workspace; public-sample labels by ReportLab'})
final = OUT / f'{NAME}.pdf'
with final.open('wb') as stream:
    writer.write(stream)
shutil.copyfile(final, PUBLIC / final.name)
subprocess.run([str(POPPLER), '-f', '1', '-singlefile', '-scale-to', '1600', '-png', str(final), str(PUBLIC / f'{NAME}-cover')], check=True)
with Image.open(PUBLIC / f'{NAME}-cover.png') as cover:
    width, height = cover.size
meta = {'title': 'FortHash sample audit report', 'pageCount': count, 'pdf': f'/reports/{NAME}.pdf', 'cover': f'/reports/{NAME}-cover.png', 'coverWidth': width, 'coverHeight': height, 'sha256': hashlib.sha256(final.read_bytes()).hexdigest(), 'sample': True, 'sampleMark': 'diagonal-watermark', 'palette': 'ice-slate-coral', 'renderer': 'FortHash Audit Workspace standard template'}
(PUBLIC / f'{NAME}.json').write_text(json.dumps(meta, indent=2) + '\n')
print(json.dumps({'pages': count, 'cover': [width, height], 'output': str(final)}))
