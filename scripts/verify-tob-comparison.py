"""Check source coverage and PDF geometry; assemble contact sheets for visual QA."""
from pathlib import Path
from collections import Counter
import json, re, unicodedata
import pdfplumber
from pypdf import PdfReader
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
TMP=ROOT/'tmp/pdfs/tob-comparison'
SOURCE=ROOT/'dashboard/.sites-runtime/references/trailofbits-aave.pdf'
FULL=ROOT/'output/pdf/forthash-aave-v3-layout-comparison.pdf'
COMPARE=ROOT/'output/pdf/tob-forthash-side-by-side.pdf'
manifest=json.loads((TMP/'manifest.json').read_text())
def tokens(text):return Counter(re.findall(r'[A-Za-z_][A-Za-z_0-9]*|\d+',unicodedata.normalize('NFKC',text)))
def caption_count(pages):return sum(bool(re.match(r'^Figure (?:\d+|D)\.\d+:',line['text'])) for p in pages for line in p.extract_text_lines(return_chars=False))
with pdfplumber.open(SOURCE) as source,pdfplumber.open(FULL) as full,pdfplumber.open(COMPARE) as comparison:
    source_text='\n'.join(p.crop((0,0,p.width,738)).extract_text()or'' for p in source.pages[3:])
    full_text='\n'.join(p.extract_text()or'' for p in full.pages)
    missing=tokens(source_text)-tokens(full_text)
    assert not missing,missing
    original_urls={l['uri'] for p in source.pages[3:] for l in p.hyperlinks if l.get('uri')}
    recreated_urls={l['uri'] for p in full.pages for l in p.hyperlinks if l.get('uri')}
    assert not original_urls-recreated_urls,original_urls-recreated_urls
    assert caption_count(source.pages[3:])==caption_count(full.pages)
    assert len(source.pages)==54 and len(comparison.pages)==6
    assert manifest['findings']==15
    for document in [full,comparison]:
        out_of_bounds=[(i+1,c['text']) for i,p in enumerate(document.pages) for c in p.chars if c['x0']<-.1 or c['x1']>p.width+.1 or c['top']<-.1 or c['bottom']>p.height+.1]
        assert not out_of_bounds,out_of_bounds[:10]
    print(f'{len(full.pages)} recreated pages; 15 findings; all source body tokens, {len(original_urls)} URLs, and {caption_count(full.pages)} captions preserved; both PDFs have valid text bounds.')
    print('Short body pages:',[(i+1,len(p.chars)) for i,p in enumerate(full.pages) if len(p.chars)<500 and i])
reader=PdfReader(FULL)
page_ids={p.indirect_reference.idnum for p in reader.pages}
internal_links=0
for page in reader.pages:
    for annotation in page.get('/Annots',[]):
        annotation=annotation.get_object();destination=annotation.get('/Dest')
        if isinstance(destination,list):
            assert destination[0].idnum in page_ids
            internal_links+=1
assert internal_links>=60,internal_links
print(f'{internal_links} valid internal navigation links.')
for start in range(1,manifest['pages']+1,12):
    sheet=Image.new('RGB',(1110,1744),'#ddd');draw=ImageDraw.Draw(sheet)
    for k,n in enumerate(range(start,min(start+12,manifest['pages']+1))):
        im=Image.open(TMP/f'full-page-{n:02}.png');im.thumbnail((350,410))
        x=10+(k%3)*370;y=10+(k//3)*436
        sheet.paste(im,(x+(350-im.width)//2,y+20));draw.text((x,y),f'PAGE {n}',fill='black')
    sheet.save(TMP/f'contact-{start:02}.png')
comparison_sheet=Image.new('RGB',(1200,1455),'#ddd')
for i in range(1,7):
    im=Image.open(TMP/f'comparison-page-{i}.png');im.thumbnail((594,465))
    comparison_sheet.paste(im,(((i-1)%2)*600,((i-1)//2)*485))
comparison_sheet.save(TMP/'comparison-contact.png')
