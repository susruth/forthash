"""Reflow the licensed Aave V3 source report into the FortHash report design.

This creates comparison artifacts only. It never writes to the live audit workspace.
"""
from pathlib import Path
from collections import Counter
from copy import deepcopy
from xml.sax.saxutils import escape
import json, re, math, unicodedata, subprocess
import pdfplumber
from pypdf import PdfReader
from PIL import Image as PILImage, ImageDraw, ImageFont
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
    Table, TableStyle, Flowable, Image, KeepTogether,
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing, Group, Path as VectorPath
from reportlab.lib.utils import ImageReader
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'dashboard/.sites-runtime/references/trailofbits-aave.pdf'
TMP = ROOT / 'tmp/pdfs/tob-comparison'
OUT = ROOT / 'output/pdf'
BRAND = ROOT / 'dashboard/public/brand'
POPPLER = Path('/Users/susruth/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/pdftoppm')
SOURCE_URL = 'https://github.com/trailofbits/publications/blob/master/reviews/2021-11-aave-v3-securityreview.pdf'
LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/'
FULL = OUT / 'forthash-aave-v3-layout-comparison.pdf'
COMPARE = OUT / 'tob-forthash-side-by-side.pdf'
INK, BONE, LIME = map(colors.HexColor, ['#0B0D0E', '#F2F0EA', '#B7F34A'])
GRAPHITE, MUTED, RULE = map(colors.HexColor, ['#777C7E', '#4C5254', '#D6D6CF'])
W, H, M = 595.28, 841.89, 48
CW = W - 2 * M
for name, file in [('FH', 'DejaVuSans.ttf'), ('FH-Bold', 'DejaVuSans-Bold.ttf'), ('FH-Mono', 'DejaVuSansMono.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(BRAND / 'Fonts' / file)))
pdfmetrics.registerFontFamily('FH', normal='FH', bold='FH-Bold', italic='FH', boldItalic='FH-Bold')

def style(name, **kw):
    values=dict(fontName='FH', fontSize=9.5, leading=14.8, textColor=INK, spaceAfter=12, splitLongWords=True)
    values.update(kw)
    return ParagraphStyle(name, **values)
ST = {
    'body': style('body'),
    'bullet': style('bullet', leftIndent=15, firstLineIndent=-15),
    'section': style('section', fontName='FH-Bold', fontSize=23, leading=29, spaceAfter=24, keepWithNext=True),
    'finding': style('finding', fontName='FH-Bold', fontSize=20, leading=25, spaceAfter=18, keepWithNext=True),
    'sub': style('sub', fontName='FH-Bold', fontSize=9, leading=13, spaceBefore=12, spaceAfter=10, keepWithNext=True),
    'caption': style('caption', fontSize=8, leading=12, textColor=MUTED, spaceAfter=16),
    'cell': style('cell', fontSize=8.2, leading=12.5, spaceAfter=0),
    'cellbold': style('cellbold', fontName='FH-Bold', fontSize=8.2, leading=12.5, spaceAfter=0),
    'small': style('small', fontSize=8.2, leading=12.5, textColor=MUTED),
    'tag': style('tag', fontName='FH-Mono', fontSize=8, leading=12, textColor=GRAPHITE, spaceAfter=14, keepWithNext=True),
}

def norm(s):
    return unicodedata.normalize('NFKC', s).replace('\u2011', '-').replace('\u2013', '-').replace('\u2014', '-')

def xml(s):
    return escape(norm(s))

def svg_logo(variant, width=110):
    """Parse the exact outline paths supplied in the brand pack, no redraw."""
    root = ET.parse(BRAND / f'Logo/Horizontal_{variant}.svg').getroot()
    _, _, vw, vh = map(float, root.attrib['viewBox'].split())
    drawing = Drawing(width, width * vh / vw)
    group = Group()
    # These supplied SVGs use M/L/Q/C/Z paths and translate + scale transforms.
    for el in root.iter():
        if not el.tag.endswith('path'):
            continue
        tokens = re.findall(r'[MLHVQCZmlhvqcz]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?', el.attrib['d'])
        path = VectorPath(fillColor=colors.HexColor(el.attrib['fill']), strokeColor=None)
        i, command = 0, None
        while i < len(tokens):
            if tokens[i].isalpha():
                command = tokens[i]; i += 1
            if command.upper() == 'Z':
                path.closePath(); command = None; continue
            counts = {'M': 2, 'L': 2, 'H':1, 'V':1, 'Q': 4, 'C': 6}
            count = counts[command.upper()]
            vals = list(map(float, tokens[i:i+count])); i += count
            if command == 'M': path.moveTo(*vals); command = 'L'
            elif command == 'L': path.lineTo(*vals)
            elif command == 'H': path.lineTo(vals[0],path.points[-1])
            elif command == 'V': path.lineTo(path.points[-2],vals[0])
            elif command == 'C': path.curveTo(*vals)
            elif command == 'Q':
                x0, y0 = path.points[-2:]
                x1, y1, x2, y2 = vals
                path.curveTo(x0+2*(x1-x0)/3, y0+2*(y1-y0)/3,
                             x2+2*(x1-x2)/3, y2+2*(y1-y2)/3, x2, y2)
            else: raise ValueError(f'Unsupported path: {command}')
        transform = re.match(r'translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)(?: ([-\d.]+))?\)', el.attrib['transform'])
        tx, ty, sx, sy = transform.groups(); tx,ty,sx,sy=map(float,[tx,ty,sx,sy or sx])
        sub=Group(path); sub.transform=(sx,0,0,-sy,tx,vh-ty); group.add(sub)
    group.scale(width/vw, width/vw); drawing.add(group)
    return drawing

LOGOS = {k: svg_logo(k) for k in ['Bone', 'Obsidian']}

def words_markup(words, links):
    result, prior = [], None
    for word in sorted(words, key=lambda w: w['x0']):
        if prior and word['x0'] - prior['x1'] > 1.2:
            result.append(' ')
        text = xml(word['text'])
        font = word['fontname']
        if 'Consolas' in font:
            text = '<font name="FH-Mono" size="8.8">' + text + '</font>'
        elif 'Bold' in font:
            text = '<b>' + text + '</b>'
        for link in links:
            cx, cy = (word['x0']+word['x1'])/2, (word['top']+word['bottom'])/2
            if link.get('uri') and link['x0']-1 <= cx <= link['x1']+1 and link['top']-2 <= cy <= link['bottom']+2:
                text = '<a href="'+escape(link['uri'], {'"':'&quot;'})+'" color="#496E20">'+text+'</a>'
                break
        result.append(text); prior = word
    return ''.join(result)

def extract_blocks():
    blocks, source_lines, table_rows, image_count = [], 0, 0, 0
    with pdfplumber.open(SOURCE) as pdf:
        for page_number, page in enumerate(pdf.pages, 1):
            if page_number <= 3: continue  # Cover recreated; contents regenerated.
            tables=[]
            for table in page.find_tables():
                rows=table.extract()
                if max(map(len, rows), default=0) >= 2 and any(sum(c is not None for c in row)>1 for row in rows):
                    tables.append(table)
            words=page.extract_words(extra_attrs=['fontname','size'], expand_ligatures=True)
            lines=page.extract_text_lines(return_chars=False)
            events=[]
            for line in lines:
                if line['top'] > 738: continue  # Original page furniture only.
                source_lines += 1
                if any(t.bbox[1]-1 <= (line['top']+line['bottom'])/2 <= t.bbox[3]+1 and t.bbox[0]-1 <= line['x0'] <= t.bbox[2]+1 for t in tables):
                    continue
                lw=[w for w in words if w['top'] < line['bottom']-1 and w['bottom'] > line['top']+1 and line['x0']-1<=w['x0']<=line['x1']+1]
                if not lw: raise RuntimeError(f'Missing words p{page_number}: {line}')
                text=norm(line['text'])
                max_size=max(w['size'] for w in lw)
                code=sum(len(w['text']) for w in lw if 'Consolas' in w['fontname'] and w['size']<10) > len(text)*.65
                bold=all('Bold' in w['fontname'] for w in lw)
                kind='code' if code else 'heading' if max_size>=15 else 'caption' if re.match(r'^Figure (?:\d+|D)\.\d+:',text) else 'fix-heading' if page_number>=52 and text.startswith('TOB-AAVE-') else 'sub' if bold else 'bullet' if re.match(r'^[●❑❏]',text) else 'body'
                if page_number in [48,49] and re.fullmatch(r'[A-Za-z]+\.sol',text):kind='sub'
                highlights=[]
                if code:
                    for rect in page.rects:
                        tone=rect.get('non_stroking_color')
                        if isinstance(tone,tuple) and len(tone)==3 and tone[0]>.9 and .6<tone[1]<.95 and tone[2]<.5 and rect['top']<line['bottom'] and rect['bottom']>line['top']:
                            highlights.append([max(0,round((rect['x0']-77.2)/4.94)),round((rect['x1']-77.2)/4.94)])
                events.append(dict(kind=kind,text=text,html=words_markup(lw,page.hyperlinks),top=line['top'],bottom=line['bottom'],x=line['x0'],words=lw,highlights=highlights,source=[page_number]))
            for t in tables:
                rows=[[norm(c or '') for c in row] for row in t.extract()]
                table_rows += len(rows)
                events.append(dict(kind='table',rows=rows,top=t.bbox[1],bottom=t.bbox[3],source=[page_number],widths=[(c[2]-c[0]) if c else 0 for c in t.rows[0].cells]))
            for image in page.images:
                if page_number==1: continue
                image_count+=1
                events.append(dict(kind='image',top=image['top'],bottom=image['bottom'],source=[page_number],width=image['width'],height=image['height']))
            # Slither command lines are 11-point mono; preserve them as evidence too.
            for event in events:
                if event['kind']=='body' and event['text'].startswith(('slither-check-erc ', '- slither', '- slither-prop ')):
                    event['kind']='code'
            events.sort(key=lambda e:e['top'])
            for event in events:
                prior=blocks[-1] if blocks else None
                continuation = prior and (prior['source'][-1] != page_number or event['top']-prior['bottom'] < 12)
                table_continuation = prior and prior['source'][-1]!=page_number and event['rows'][0][0] not in ['#','Category Name','Class','Severity','Difficulty','Rating','Vulnerability Classes','Severity Categories','Difficulty Levels','Code Maturity Classes','Rating Criteria'] if event['kind']=='table' else False
                if prior and event['kind']=='table' and prior['kind']=='table' and table_continuation and len(prior['rows'][0])==len(event['rows'][0]):
                    prior['rows']+=event['rows'];prior['source']+=event['source'];prior['bottom']=event['bottom'];continue
                if prior and event['kind']=='code' and prior['kind']=='code' and (prior['source'][-1]!=page_number or event['top']-prior['bottom']<30):
                    prior['lines'].append(event);prior['source']+=event['source'];prior['bottom']=event['bottom'];continue
                if prior and event['kind']=='body' and prior['kind']=='fix-heading' and continuation and not event['text'].startswith(('Fixed.','Risk accepted.')):
                    prior['text']+=' '+event['text'];prior['html']+=' '+event['html'];prior['source']+=event['source'];prior['bottom']=event['bottom'];continue
                # Rejoin paragraph and list continuations across the source page boundary.
                if prior and event['kind']=='body' and prior['kind'] in ['body','bullet'] and continuation and not event['text'].startswith(('Severity:','Type:','Target:','TOB-AAVE-')) and not prior['text'].startswith(('Severity:','Type:','Target:')):
                    prior['text']+=' '+event['text'];prior['html']+=' '+event['html'];prior['source']+=event['source'];prior['bottom']=event['bottom'];continue
                if prior and event['kind']=='heading' and prior['kind']=='heading' and event['top']-prior['bottom']<10:
                    prior['text']+=' '+event['text'];prior['html']+=' '+event['html'];prior['bottom']=event['bottom'];continue
                if event['kind']=='code':event['lines']=[deepcopy(event)]
                blocks.append(event)
    # Extract the original equation pixels, without modifying the image.
    for im in PdfReader(SOURCE).pages[32].images:im.image.save(TMP/'source-formula.png')
    return blocks,dict(source_pages=54,body_lines=source_lines,table_rows=table_rows,images=image_count)

class CodeBlock(Flowable):
    def __init__(self, lines, width=CW, continued=False, caption=None):
        super().__init__();self.lines=lines;self.width=width;self.continued=continued;self.caption=caption
        self.caption_height=(caption.wrap(width,1000)[1]+8) if caption else 0
        self.code_height=len(lines)*11.8+28;self.height=self.code_height+self.caption_height
    def wrap(self, aw, ah):return self.width,self.height
    def split(self, aw, ah):
        n=math.floor((ah-28)/11.8)
        if n<2:return []
        if len(self.lines)-n<4:n=len(self.lines)-4
        if n<2:return []
        return [CodeBlock(self.lines[:n],self.width,self.continued), CodeBlock(self.lines[n:],self.width,True,self.caption)]
    def draw(self):
        c=self.canv;c.setFillColor(BONE);c.setStrokeColor(RULE);c.setLineWidth(.6);c.rect(0,self.caption_height,self.width,self.code_height,stroke=1,fill=1)
        c.setFont('FH-Mono',7.8);c.setFillColor(INK)
        for i,line in enumerate(self.lines):
            baseline=self.height-18-i*11.8
            for start,end in line['highlights']:
                c.setFillColor(LIME);c.rect(12+stringWidth(line['text'][:start],'FH-Mono',7.8),baseline-2.3,stringWidth(line['text'][start:end],'FH-Mono',7.8),10.1,fill=1,stroke=0)
            c.setFillColor(INK);c.drawString(12,baseline,line['text'])
        if self.caption:self.caption.drawOn(c,0,0)
    def code_lines(block):
        lines=[]
        previous=None
        for line in block['lines']:
            if previous and line['source']==previous['source'] and line['top']-previous['bottom']>9:
                lines.append(dict(text='',highlights=[]))
            indent=max(0,round((line['x']-77.2)/4.94))
            s=' '*indent+line['text']
            max_chars=math.floor((CW-24)/stringWidth('M','FH-Mono',7.8))
            offset=0;prefix=0
            while len(s)>max_chars:
                highlights=[[max(prefix,a-offset+prefix),min(max_chars,b-offset+prefix)] for a,b in line['highlights'] if a<offset+max_chars-prefix and b>offset]
                lines.append(dict(text=s[:max_chars],highlights=highlights));offset+=max_chars-prefix;prefix=min(indent+2,10);s=' '*prefix+s[max_chars:]
            highlights=[[max(prefix,a-offset+prefix),min(len(s),b-offset+prefix)] for a,b in line['highlights'] if a<offset+len(s)-prefix and b>offset]
            lines.append(dict(text=s,highlights=highlights))
            previous=line
        return lines

class Section(Paragraph):
    def __init__(self,title,key,level=0,source_page=None):
        super().__init__(xml(title),ST['section' if level==0 else 'finding']);self.report_title=title;self.key=key;self.level=level;self.source_page=source_page

class Cover(Flowable):
    def __init__(self):super().__init__();self.width=CW;self.height=H-174
    def draw(self):
        c=self.canv;c.saveState();c.setFillColor(INK);c.rect(-M,-78,W,H,fill=1,stroke=0)
        logo=svg_logo('Bone',184);renderPDF.draw(logo,c,0,self.height-50)
        c.setFillColor(LIME);c.rect(0,self.height-142,28,3,stroke=0,fill=1)
        c.setFont('FH-Mono',9);c.drawString(0,self.height-173,'SECURITY ASSESSMENT / LAYOUT COMPARISON')
        c.setFillColor(BONE);c.setFont('FH-Bold',37);c.drawString(0,self.height-249,'Aave V3')
        c.setFont('FH',12);c.drawString(0,self.height-282,'Solidity / Ethereum')
        c.setStrokeColor(MUTED);c.line(0,152,CW,152)
        c.setFillColor(LIME);c.setFont('FH-Mono',8);c.drawString(0,127,'ORIGINAL AUDIT BY TRAIL OF BITS')
        c.setFillColor(BONE);c.setFont('FH',9.5)
        for i,line in enumerate(['Original report: 29 November 2021','Fix log added: 21 January 2022','Layout recreation: 3 October 2026']):c.drawString(0,101-i*20,line)
        c.setFont('FH',8);c.setFillColor(GRAPHITE)
        c.drawString(0,21,'Full source content, reformatted for visual comparison.')
        c.drawString(0,5,'FortHash did not perform the underlying assessment.')
        c.restoreState()

class ReportDoc(BaseDocTemplate):
    def __init__(self,path):
        super().__init__(str(path),pagesize=(W,H),leftMargin=M,rightMargin=M,topMargin=96,bottomMargin=78,title='Aave V3 - FortHash layout comparison',author='Trail of Bits (original audit); FortHash (layout comparison)')
        self.addPageTemplates(PageTemplate(id='report',frames=Frame(M,78,CW,H-174,id='body',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0),onPageEnd=self.decorate))
        self.sections={};self.running='Aave V3 assessment';self.total_pages=0
    def beforeDocument(self):self.running='Aave V3 assessment';self.sections={}
    def decorate(self,c,doc):
        if doc.page==1:return
        renderPDF.draw(LOGOS['Obsidian'],c,M,H-51)
        c.setFont('FH-Mono',7.2);c.setFillColor(GRAPHITE)
        caption=self.running
        while stringWidth(caption,'FH-Mono',7.2)>CW-130:caption=caption[:-4]+'...'
        c.drawRightString(W-M,H-42,caption)
        c.setStrokeColor(RULE);c.setLineWidth(.65);c.line(M,H-60,W-M,H-60);c.line(M,55,W-M,55)
        c.setFont('FH-Mono',6.3);c.setFillColor(GRAPHITE)
        c.drawString(M,38,'COMPARISON SAMPLE / ORIGINAL AUDIT: TRAIL OF BITS')
        c.drawRightString(W-M,38,str(doc.page))
        c.setFont('FH',6.2);c.drawString(M,25,'© 2021 Trail of Bits. Content and this adaptation: CC BY-SA 4.0.')
    def afterFlowable(self,f):
        if isinstance(f,Section):
            self.running=f.report_title;self.canv.bookmarkPage(f.key);self.canv.addOutlineEntry(f.report_title,f.key,f.level,False)
            if f.key!='contents':self.notify('TOCEntry',(f.level,xml(f.report_title),self.page,f.key))
            self.sections[f.key]=dict(page=self.page,title=f.report_title,source_page=f.source_page)

def para(s,kind='body'):return Paragraph(s,ST[kind])

def source_table(block):
    rows=deepcopy(block['rows']);flow=[]
    if rows and rows[0][0] and not any(rows[0][1:]):flow.append(para(xml(rows.pop(0)[0]),'sub'))
    cols=len(rows[0]);header=rows[0][0] in ['#','Category Name','Class','Severity','Difficulty','Rating']
    if cols==4:widths=[34,255,105,CW-394]
    elif cols==3:widths=[270,85,CW-355]
    else:widths=[132,CW-132]
    # Original vulnerability/category count graphics become compact count cells.
    cells=[]
    for ri,row in enumerate(rows):
        output_row=[]
        for ci,cell in enumerate(row):
            html=xml(re.sub(r'\s*◼+', '',cell).replace('\n',' '))
            if cols==4 and ci==1 and ri and row[0].isdigit():html=f'<a href="#finding-{int(row[0]):03}" color="#0B0D0E">'+html+'</a>'
            output_row.append(para(html,'cellbold' if header and ri==0 else 'cell'))
        cells.append(output_row)
    table=Table(cells,colWidths=widths,repeatRows=1 if header else 0,hAlign='LEFT')
    padding=4 if cols==4 else 10
    commands=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),padding),('BOTTOMPADDING',(0,0),(-1,-1),padding),('LINEBELOW',(0,0),(-1,-1),.55,RULE)]
    if header:commands.append(('BACKGROUND',(0,0),(-1,0),BONE))
    else:commands.append(('BACKGROUND',(0,0),(0,-1),BONE))
    table.setStyle(TableStyle(commands));flow += [table,Spacer(1,18)];return flow

def dashboard_panels(blocks):
    tables=[b for b in blocks if b['kind']=='table']
    names=[b['text'] for b in blocks if b['kind']=='sub']
    if len(tables)!=4 or len(names)!=4:raise RuntimeError('Unexpected project dashboard structure')
    panel_width=(CW-20)/2
    panels=[]
    for panel_index,(name,block) in enumerate(zip(names,tables)):
        rows=deepcopy(block['rows'])
        cells=[[para(xml(row[0].replace('\n',' ')),'cell'),para(xml(row[1].replace('\n',' ')),'cellbold')] for row in rows]
        # Remove only the decorative black-square count bars; all labels and counts remain.
        table=Table(cells,colWidths=[92,panel_width-92] if panel_index<2 else [panel_width-60,60],hAlign='LEFT')
        table.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('BACKGROUND',(0,0),(-1,-1),BONE),('LINEBELOW',(0,0),(-1,-1),.5,RULE)]))
        panels.append([para(xml(name),'sub'),table])
    grid=Table([[panels[0],panels[1]],[panels[2],panels[3]]],colWidths=[CW/2,CW/2],hAlign='LEFT')
    grid.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),20),('TOPPADDING',(0,0),(-1,-1),0),('BOTTOMPADDING',(0,0),(-1,-1),14)]))
    return [grid]

MAJOR = ['Executive Summary','Project Dashboard','Code Maturity Evaluation','Engagement Goals','Recommendations Summary','Findings Summary','A. Vulnerability Classifications','B. Code Maturity Classifications','C. Token Integration Checklist','D. Code Quality Recommendations','E. Fix Log','Detailed Fix Log']

def build_full(blocks):
    story=[Cover(),PageBreak(),Section('Source report & attribution','attribution'),
        para('This is a visual recreation of the complete Trail of Bits Aave V3 assessment. FortHash branding, fonts, spacing, tables, page breaks, running headers, and navigation have been applied to the source report for comparison. The underlying assessment and technical conclusions remain attributed to Trail of Bits. FortHash did not conduct or verify this historical audit.'),
        para('<b>Original report:</b> Aave V3 Security Assessment<br/><b>Initial delivery:</b> November 29, 2021<br/><b>Changelog:</b> January 21, 2022: Fix Log (Appendix E) added'),
        para('Prepared By','sub'),
        para('Alexander Remie | Trail of Bits<br/>alexander.remie@trailofbits.com<br/><br/>Simone Monica | Trail of Bits<br/>simone.monica@trailofbits.com<br/><br/>Will Song | Trail of Bits<br/>will.song@trailofbits.com<br/><br/>Troy Sargent | Trail of Bits<br/>troy.sargent@trailofbits.com'),
        para('Attribution & reuse','sub'),
        para('© 2021 Trail of Bits. Original report and this content adaptation are licensed under <a href="'+LICENSE_URL+'" color="#496E20">Creative Commons Attribution-ShareAlike 4.0 International</a>. The source is provided as-is, without warranties, under that license. FortHash trademarks and supplied brand assets remain the property of their respective owner; no trademark rights are granted by this comparison.'),
        para('<a href="'+SOURCE_URL+'" color="#496E20">Open the original Trail of Bits report</a><br/><a href="https://github.com/trailofbits/publications/blob/master/LICENSE" color="#496E20">View the source repository license</a>'),
        PageBreak(),Section('Contents','contents')]
    toc=TableOfContents();toc.levelStyles=[style('toc0',fontSize=9.2,leading=14,spaceBefore=9,spaceAfter=0),style('toc1',fontSize=8.3,leading=12,leftIndent=14,spaceBefore=5,spaceAfter=0)]
    story += [toc,PageBreak()]
    i=0;finding_count=0;all_sources=[]
    while i<len(blocks):
        b=blocks[i];kind=b['kind'];all_sources+=b['source']
        if kind=='heading':
            title=b['text'];match=re.match(r'^(\d+)\. (.+)',title)
            if title in MAJOR:
                key='section-'+re.sub(r'[^a-z0-9]+','-',title.lower()).strip('-')
                if i:story.append(PageBreak())
                story += [para(('APPENDIX / ' if re.match(r'^[A-E]\.',title) else 'REPORT / ')+f'SOURCE PAGE {b["source"][0]}','tag'),Section(title,key,source_page=b['source'][0])]
                if title=='Project Dashboard':
                    j=i+1
                    while j<len(blocks) and blocks[j]['kind']!='heading':j+=1
                    story.extend(dashboard_panels(blocks[i+1:j]));i=j-1
            elif match:
                finding_count+=1;key=f'finding-{int(match[1]):03}'
                story += [PageBreak(),para(f'TOB-AAVE-{int(match[1]):03} / ORIGINAL FINDING','tag'),Section(title,key,1,b['source'][0])]
                # Preserve every original field; use a FortHash metadata grid.
                metadata=[];j=i+1
                while j<len(blocks) and blocks[j]['kind'] not in ['sub','heading','code','table','image']:
                    metadata.append(blocks[j]['text']);j+=1
                raw=' '.join(metadata)
                parsed=re.match(r'Severity: (.*?) Difficulty: (.*?) Type: (.*?) Finding ID: (.*?) Target: (.*)',raw)
                if not parsed:raise ValueError('Could not parse finding metadata: '+raw)
                severity,difficulty,typ,fid,target=parsed.groups()
                pairs=[['Severity',severity,'Difficulty',difficulty],['Type',typ,'Finding ID',fid],['Target',target,'','']]
                data=[[para(xml(c),'cellbold' if k%2==0 else 'cell') for k,c in enumerate(row)] for row in pairs]
                table=Table(data,colWidths=[57,175,80,CW-312],hAlign='LEFT');table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),BONE),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('SPAN',(1,2),(3,2)),('LINEBEFORE',(0,0),(0,-1),2,LIME)]))
                story += [table,Spacer(1,14)];i=j-1
            else:story.append(para(xml(title),'sub'))
        elif kind=='table':story.extend(source_table(b))
        elif kind=='code':
            caption=None
            if i+1<len(blocks) and blocks[i+1]['kind']=='caption':
                caption=para(blocks[i+1]['html'],'caption');i+=1
            story += [CodeBlock(CodeBlock.code_lines(b),caption=caption),Spacer(1,16 if caption else 8)]
        elif kind=='image':
            image=Image(str(TMP/'source-formula.png'),width=CW,height=CW*b['height']/b['width']);story += [image,Spacer(1,18)]
        elif kind=='sub' and b['text'] in ['Exploit Scenario','ReserveLogic.sol']:
            # Keep the scenario and its recommendations together, and balance the
            # final two code-quality subsections instead of leaving a lone bullet.
            j=i+1
            while j<len(blocks) and blocks[j]['kind'] in ['body','sub','bullet','caption']:j+=1
            tail=[para(item['html'],item['kind'] if item['kind']!='sub' else 'sub') for item in blocks[i:j]]
            story.append(KeepTogether(tail));i=j-1
        elif kind in ['sub','fix-heading']:story.append(para(b['html'],'sub'))
        elif kind=='caption':story.append(para(b['html'],'caption'))
        elif kind=='bullet':
            j=i+1
            while j<len(blocks) and blocks[j]['kind']=='bullet':j+=1
            if j-i<=4:
                story.append(KeepTogether([para(item['html'],'bullet') for item in blocks[i:j]]));i=j-1
            else:story.append(para(b['html'],'bullet'))
        else:story.append(para(b['html']))
        i+=1
    if finding_count!=15:raise RuntimeError(f'Expected 15 findings, found {finding_count}')
    doc=ReportDoc(FULL);doc.multiBuild(story,maxPasses=5)
    manifest=dict(pages=len(PdfReader(FULL).pages),findings=finding_count,sections=doc.sections)
    (TMP/'manifest.json').write_text(json.dumps(manifest,indent=2));return manifest

def render_one(pdf,page,path,width=1200):
    subprocess.run([str(POPPLER),'-f',str(page),'-l',str(page),'-scale-to',str(width),'-png','-singlefile',str(pdf),str(path.with_suffix(''))],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)

def build_comparison(manifest):
    # Compare equivalent sections; the complete recreation supplies every continuation.
    pairs=[('Cover',1,1),('Executive summary',4,manifest['sections']['section-executive-summary']['page']),
           ('Project dashboard',6,manifest['sections']['section-project-dashboard']['page']),
           ('Findings index',15,manifest['sections']['section-findings-summary']['page']),
           ('Finding 07: eMode category',25,manifest['sections']['finding-007']['page']),
           ('Appendix E: fix log',50,manifest['sections']['section-e-fix-log']['page'])]
    c=canvas.Canvas(str(COMPARE),pagesize=(1280,1000));c.setTitle('Trail of Bits / FortHash - side-by-side report layout comparison');c.setAuthor('Trail of Bits (source); FortHash (layout comparison)')
    for title,sp,fp in pairs:
        original=TMP/f'compare-original-{sp}.png';reflow=TMP/f'compare-forthash-{fp}.png'
        render_one(SOURCE,sp,original,1600);render_one(FULL,fp,reflow,1600)
        c.setFillColor(BONE);c.rect(0,0,1280,1000,fill=1,stroke=0)
        c.setFillColor(INK);c.setFont('FH-Bold',22);c.drawString(34,956,title)
        c.setFont('FH-Mono',9);c.setFillColor(MUTED)
        c.drawString(34,927,f'TRAIL OF BITS / ORIGINAL PAGE {sp}')
        c.drawString(661,927,f'FORTHASH / REFORMATTED PAGE {fp}')
        for image,x in [(original,34),(reflow,661)]:
            im=PILImage.open(image);iw,ih=im.size;scale=min(584/iw,818/ih);dw,dh=iw*scale,ih*scale
            c.setFillColor(colors.white);c.setStrokeColor(RULE);c.rect(x,80,584,818,stroke=1,fill=1)
            c.drawImage(ImageReader(im),x+(584-dw)/2,80+(818-dh)/2,width=dw,height=dh)
        c.setFillColor(MUTED);c.setFont('FH',8)
        c.drawString(34,49,'Same source material. Different pagination; continuation pages are in the complete FortHash PDF.')
        c.drawString(34,31,'Original audit: © 2021 Trail of Bits. Source and content adaptation: CC BY-SA 4.0. Layout comparison only.')
        c.linkURL(SOURCE_URL,(34,923,330,939),relative=0,thickness=0)
        c.showPage()
    c.save()
    # A standalone browser-independent preview for the user.
    render_one(COMPARE,5,ROOT/'output/pdf/tob-forthash-finding-comparison.png',1700)
    (TMP/'comparison-pairs.json').write_text(json.dumps(pairs,indent=2))

if __name__=='__main__':
    TMP.mkdir(parents=True,exist_ok=True);OUT.mkdir(parents=True,exist_ok=True)
    blocks,counts=extract_blocks()
    (TMP/'source-blocks.json').write_text(json.dumps(blocks,ensure_ascii=False,indent=2))
    manifest=build_full(blocks);build_comparison(manifest)
    print(json.dumps(dict(**counts,**manifest,full=str(FULL),comparison=str(COMPARE)),indent=2))
