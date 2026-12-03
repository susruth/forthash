import { PDFDocument, PDFName, type PDFFont, type PDFPage, rgb, pushGraphicsState, popGraphicsState, concatTransformationMatrix } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import palette from "./report-palette.json";
import { assessmentApproach } from "./standard-report";
import { findingCode, type Report } from "./audit-types";
import { reportDate, reportLimitations, reportOutline, automaticSectionBlocks, reportStats, reviewPeriod, severityGuide, statusGuide } from "./report-presentation";
import { includedReportSections, type ReportSection } from "./report-content";
import { codeLanguageLabels, codePalette, highlightCode, wrapCodeTokens, type CodeSnippet, type CodeLine } from "./evidence-code";

export function wrapReportText(text: string, measure: (s: string) => number, width: number): string[] {
  const output: string[] = [];
  for (const raw of text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").replaceAll("\t", "    ").split("\n")) {
    if (!raw) { output.push(""); continue; }
    let line = "";
    for (const token of raw.match(/\s+|\S+/g) || []) {
      if (measure(line + token) <= width) { line += token; continue; }
      if (line.trim()) { output.push(line.trimEnd()); line = ""; }
      if (!token.trim()) continue;
      for (const character of Array.from(token)) {
        if (line && measure(line + character) > width) { output.push(line); line = ""; }
        line += character;
      }
    }
    output.push(line.trimEnd());
  }
  return output;
}
type Fonts = { regular: Uint8Array; bold: Uint8Array; math: Uint8Array; mono?: Uint8Array };
type BrandLogos = { bone: string; obsidian: string };
type Color = ReturnType<typeof rgb>;
const color = (hex: string) => rgb(parseInt(hex.slice(0,2),16)/255, parseInt(hex.slice(2,4),16)/255, parseInt(hex.slice(4,6),16)/255);
async function loadFonts(): Promise<Fonts> {
  const load = async (path: string) => { const r = await fetch(path); if (!r.ok) throw new Error("The report fonts could not be loaded. Try the download again."); return new Uint8Array(await r.arrayBuffer()); };
  const [regular,bold,math,mono] = await Promise.all([
    load("/brand/Fonts/DejaVuSans.ttf"), load("/brand/Fonts/DejaVuSans-Bold.ttf"),
    load("/fonts/NotoSansMath-Regular.ttf"), load("/brand/Fonts/DejaVuSansMono.ttf"),
  ]);
  return {regular,bold,math,mono};
}
async function loadBrandLogos(): Promise<BrandLogos> {
  const load = async (variant: string) => { const r = await fetch("/brand/Logo/Horizontal_" + variant + ".svg"); if (!r.ok) throw new Error("The report branding could not be loaded. Try the download again."); return r.text(); };
  const [bone,obsidian] = await Promise.all([load("Bone"),load("Obsidian")]); return {bone,obsidian};
}
// Use the original lockup's vector geometry and transforms.
function drawBrandLogo(page: PDFPage, svg: string, x: number, top: number, width: number, tone: Color) {
  const viewBox = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!viewBox) throw new Error("Invalid brand lockup.");
  const factor = width / Number(viewBox[1]);
  for (const path of svg.matchAll(/<path\s+([^>]+)\/>/g)) {
    const d = path[1].match(/d="([^"]+)"/)?.[1];
    const transform = path[1].match(/transform="translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.-]+)(?: ([\d.-]+))?\)"/);
    const fill = path[1].match(/fill="#([\da-fA-F]{6})"/)?.[1];
    if (!d || !transform || !fill) throw new Error("Invalid brand path.");
    const [,tx,ty,sx,sy] = transform;
    page.pushOperators(pushGraphicsState(),concatTransformationMatrix(Number(sx)*factor,0,0,Number(sy??sx)*factor,x+Number(tx)*factor,top-Number(ty)*factor));
    page.drawSvgPath(d,{x:0,y:0,scale:1,color:tone});
    page.pushOperators(popGraphicsState());
  }
}

export async function buildReportPdf(report: Report, fontBytes?: Fonts, brandLogos?: BrandLogos): Promise<Uint8Array> {
  const {engagement:a,findings} = report.snapshot, stats = reportStats(report), outline=reportOutline(report);
  const number=(key:string)=>String(outline.findIndex(s=>s[0]===key)+1).padStart(2,"0");
  const extra=includedReportSections(a.reportContent);
  const highlighted = new Map<CodeSnippet, CodeLine[]>();
  const snippets=[...findings.flatMap(f=>f.codeSnippets || []),...extra.flatMap(s=>s.blocks.flatMap(b=>b.type==="code"?[b.snippet]:[]))];
  await Promise.all(snippets.map(async snippet=>highlighted.set(snippet,await highlightCode(snippet))));
  const fonts = fontBytes || await loadFonts(), logos = brandLogos || await loadBrandLogos();
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const [normal,bold,math,mono] = await Promise.all([
    doc.embedFont(fonts.regular,{subset:true}),doc.embedFont(fonts.bold,{subset:true}),
    doc.embedFont(fonts.math,{subset:true}),doc.embedFont(fonts.mono||fonts.regular,{subset:true}),
  ]);
  doc.setTitle(a.name + " - Security assessment v" + report.version);
  doc.setAuthor(a.auditors || "FORTHASH"); doc.setCreator("FORTHASH Audit Workspace");
  doc.setCreationDate(new Date(report.createdAt));
  const charsets = new Map([normal,bold,math,mono].map(f=>[f,new Set(f.getCharacterSet())]));
  const supported = new Set([...charsets.get(normal)!,...charsets.get(math)!,...charsets.get(mono)!]);
  const clean = (s: string) => Array.from(s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"")).map(c=>c==="\n"||c==="\r"||c==="\t"||supported.has(c.codePointAt(0)!) ? c : "[U+"+c.codePointAt(0)!.toString(16).toUpperCase()+"]").join("");
  const W=595.28,H=841.89,M=48,CW=W-M*2,BOTTOM=78;
  // Report surfaces and accents match the marketing site's current web palette.
  const tone=(hex:string)=>color(hex.slice(1));
  const ink=tone(palette.ink),muted=tone(palette.steel),graphite=muted,ice=tone(palette.ice),
    mist=tone(palette.mist),slate=tone(palette.slate),panel=tone(palette.panel),accent=tone(palette.coralInk),rule=tone(palette.rule);
  // Slate tokens stay readable on the shaded evidence rows; coral marks the lines.
  const syntaxColors=new Map([
    [codePalette.foreground,palette.ink],[codePalette.comment,palette.steel],
    [codePalette.keyword,palette.deepSlate],[codePalette.string,palette.deepSlate],
    [codePalette.number,palette.deepSlate],[codePalette.function,palette.slate],
  ].map(([from,to]):[string,Color]=>[from.toLowerCase(),tone(to)]));
  const severityColors: Record<string,Color> = {Critical:accent,High:accent,Medium:slate,Low:muted,Informational:muted};
  let page=doc.addPage([W,H]),y=H-98,section="Security assessment";
  const targets=new Map<string,PDFPage>(), deferred: (()=>void)[]=[];
  function runs(text:string,font:PDFFont) {
    const chars=charsets.get(font)!,result:{text:string;font:PDFFont}[]=[];
    for(const c of Array.from(text)){const f=chars.has(c.codePointAt(0)!)?font:math,last=result.at(-1);if(last?.font===f)last.text+=c;else result.push({text:c,font:f});}return result;
  }
  const measure=(text:string,font=normal,size=10)=>runs(text,font).reduce((n,r)=>n+r.font.widthOfTextAtSize(r.text,size),0);
  function draw(text:string,x:number,baseline:number,size=10,tone=ink,font=normal,p=page) {
    for(const run of runs(clean(text),font)){p.drawText(run.text,{x,y:baseline,size,color:tone,font:run.font});x+=run.font.widthOfTextAtSize(run.text,size);}
  }
  function line(top:number,p=page,tone=rule){p.drawLine({start:{x:M,y:top},end:{x:W-M,y:top},color:tone,thickness:.65});}
  function link(p:PDFPage,x:number,top:number,width:number,height:number,target:string) {
    deferred.push(()=>{const destination=targets.get(target);if(!destination)return;const annotation=doc.context.register(doc.context.obj({Type:"Annot",Subtype:"Link",Rect:[x,top-height,x+width,top],Border:[0,0,0],Dest:[destination.ref,PDFName.of("Fit")]}));p.node.addAnnot(annotation);});
  }
  function newPage() {
    page=doc.addPage([W,H]);page.drawRectangle({x:0,y:0,width:W,height:H,color:ice});drawBrandLogo(page,logos.obsidian,M,H-27,110,ink);
    const caption=section.length>38?section.slice(0,35)+"...":section;
    draw(caption,W-M-measure(caption,mono,7.5),H-42,7.5,graphite,mono);line(H-60);y=H-98;
  }
  function ensure(space:number) {if(y-space<BOTTOM){newPage();return true;}return false;}
  function paragraph(text:string,options:{size?:number;font?:PDFFont;tone?:Color;leading?:number;gap?:number;leftRule?:boolean}={}) {
    const {size=10,font=normal,tone=ink,leading=15.5,gap=14,leftRule=false}=options;
    const indent=leftRule?14:0;
    for(const row of wrapReportText(clean(text),s=>measure(s,font,size),CW-indent)){
      ensure(leading);
      if(leftRule)page.drawLine({start:{x:M,y:y+9},end:{x:M,y:y-leading+8},thickness:2,color:accent});
      if(row)draw(row,M+indent,y,size,tone,font);y-=leading;
    }
    y-=gap;
  }
  function heading(title:string,number?:string) {
    ensure(85);
    if(number){draw(number+" /",M,y,9,graphite,mono);y-=24;}
    paragraph(title,{size:23,font:bold,leading:29,gap:20});
  }
  function start(key:string,title:string,number:string) {section=title;newPage();targets.set(key,page);heading(title,number);}
  function subheading(title:string) {ensure(58);paragraph(title.toUpperCase(),{size:8,font:bold,tone:muted,leading:12,gap:14});}
  function metadata(pairs:[string,string][]) {
    for(let index=0;index<pairs.length;index+=2){
      const cells=pairs.slice(index,index+2).map(([key,value])=>({key,rows:wrapReportText(clean(value||"Not recorded"),s=>measure(s,key==="Code snapshot"||key==="Repository"?mono:normal,9),CW/2-18)}));
      const height=Math.max(...cells.map(c=>c.rows.length))*14+37;
      ensure(height);const top=y;
      cells.forEach((c,i)=>{const x=M+i*(CW/2+8);draw(c.key.toUpperCase(),x,top,7.2,graphite,mono);c.rows.forEach((row,j)=>draw(row,x,top-22-j*14,9,ink,c.key==="Code snapshot"||c.key==="Repository"?mono:normal));});
      y-=height;line(y+9);y-=12;
    }
  }
  function table(headers:string[],widths:number[],rows:{cells:string[];target?:string;pageColumn?:boolean}[]) {
    function header(){
      const cells=headers.map((h,i)=>wrapReportText(clean(h.toUpperCase()),t=>measure(t,bold,7.1),widths[i]-16));
      const height=Math.max(...cells.map(c=>c.length))*11+16;
      ensure(height+18);page.drawRectangle({x:M,y:y-height+5,width:CW,height,color:panel});let x=M;
      cells.forEach((rows,i)=>{rows.forEach((row,j)=>draw(row,x+8,y-8-j*11,7.1,muted,bold));x+=widths[i];});y-=height+11;
    }
    header();
    rows.forEach(row=>{
      const wrapped=row.cells.map((cell,i)=>wrapReportText(clean(cell),s=>measure(s,i===0?mono:normal,8.2),widths[i]-16));
      const count=Math.max(1,...wrapped.map(c=>c.length));let offset=0;
      while(offset<count){
        if(y-38<BOTTOM){newPage();header();}
        const capacity=Math.max(1,Math.floor((y-BOTTOM-18)/13.5)),take=Math.min(capacity,count-offset),top=y+10;
        let x=M;
        wrapped.forEach((cell,i)=>{for(let j=0;j<take;j++){const value=cell[offset+j];if(value)draw(value,x+8,y-j*13.5,8.2,ink,i===0?mono:normal);}x+=widths[i];});
        if(row.target&&offset===0){
          const p=page,baseline=y;
          link(p,M,top,CW,take*13.5+15,row.target);
          if(row.pageColumn){const target=row.target;deferred.push(()=>{const destination=targets.get(target);if(destination)draw(String(doc.getPages().indexOf(destination)+1),W-M-widths.at(-1)!+8,baseline,8.2,ink,mono,p);});}
        }
        y-=take*13.5+17;line(y+7);offset+=take;
        if(offset<count){newPage();header();}
      }
    });
    y-=16;
  }
  function codeBlock(text:string) {
    const rows=wrapReportText(clean(text),s=>measure(s,mono,8.2),CW-26);let offset=0;
    while(offset<rows.length){
      ensure(65);
      const capacity=Math.max(1,Math.floor((y-BOTTOM-28)/13)),take=Math.min(capacity,rows.length-offset),height=take*13+24;
      page.drawRectangle({x:M,y:y-height+11,width:CW,height,color:panel,borderColor:rule,borderWidth:.6});
      for(let i=0;i<take;i++)draw(rows[offset+i],M+13,y-7-i*13,8.2,ink,mono);
      y-=height+12;offset+=take;
      if(offset<rows.length){newPage();draw("EVIDENCE / CONTINUED",M,y,7.2,graphite,mono);y-=23;}
    }
  }
  function highlightedCode(snippet:CodeSnippet) {
    const size=8.2,leading=13,gutter=48,available=CW-gutter-24;
    const rows=highlighted.get(snippet)!.flatMap(line=>wrapCodeTokens(line.tokens.map(t=>({...t,content:clean(t.content)})),s=>measure(s,mono,size),available).map((tokens,index)=>({tokens,sourceLine:line.sourceLine,first:index===0,emphasized:line.highlighted})));
    const filename=snippet.filename || "Code excerpt";
    const titleRows=wrapReportText(clean(filename),s=>measure(s,mono,7.5),CW-26);
    let offset=0;
    while(offset<rows.length){
      const headerHeight=titleRows.length*11+29;
      ensure(headerHeight+leading+26);
      const capacity=Math.max(1,Math.floor((y-BOTTOM-headerHeight-26)/leading)),take=Math.min(capacity,rows.length-offset),height=headerHeight+take*leading+16,top=y+11;
      page.drawRectangle({x:M,y:top-height,width:CW,height,color:panel,borderColor:rule,borderWidth:.6});
      titleRows.forEach((row,index)=>draw(row,M+13,top-17-index*11,7.5,ink,mono));
      draw(codeLanguageLabels[snippet.language]+(offset?" / CONTINUED":"")+" / SOURCE LINES "+snippet.startLine+"–"+(snippet.startLine+(highlighted.get(snippet)!.length)-1),M+13,top-18-titleRows.length*11,7,muted,mono);
      const firstBaseline=top-headerHeight-5;
      for(let i=0;i<take;i++){
        const row=rows[offset+i],baseline=firstBaseline-i*leading;
        if(row.emphasized){page.drawRectangle({x:M+1,y:baseline-3,width:CW-2,height:leading,color:mist});page.drawRectangle({x:M+1,y:baseline-3,width:3,height:leading,color:accent});}
        const number=row.first?String(row.sourceLine):"↳";
        draw(number,M+gutter-8-measure(number,mono,7),baseline,7,muted,mono);
        let x=M+gutter+5;
        for(const token of row.tokens){draw(token.content,x,baseline,size,syntaxColors.get(token.color.toLowerCase())??ink,mono);x+=measure(token.content,mono,size);}
      }
      y=top-height-18;offset+=take;
      if(offset<rows.length)newPage();
    }
  }
  function subsection(title:string,text:string,options:{code?:boolean;impact?:boolean}={}) {
    if(!text)return;if(options.code)ensure(105);subheading(title);
    if(options.code)codeBlock(text);else paragraph(text,{leftRule:options.impact});
  }

  async function extraSection(s:ReportSection){
    start(s.id,s.title,number(s.id));
    for(const b of [...automaticSectionBlocks(s,report),...s.blocks]){
      if(b.type==="text"){if(b.heading)subheading(b.heading);paragraph(b.text);}
      else if(b.type==="table"){
        if(b.caption)subheading(b.caption);
        const widths=b.headers.map(()=>CW/b.headers.length);
        table(b.headers,widths,b.rows.map(cells=>({cells})));
      }else if(b.type==="code"){if(b.caption)subheading(b.caption);highlightedCode(b.snippet);}
      else {
        const bytes=Uint8Array.from(atob(b.dataUrl.split(",")[1]),c=>c.charCodeAt(0));
        const image=b.dataUrl.startsWith("data:image/png")?await doc.embedPng(bytes):await doc.embedJpg(bytes);
        const captionRows=wrapReportText(clean(b.caption),t=>measure(t,normal,9),CW);
        const scale=Math.min(CW/image.width,(H-210-captionRows.length*14)/image.height,1),width=image.width*scale,height=image.height*scale;
        ensure(height+captionRows.length*14+36);
        page.drawImage(image,{x:M+(CW-width)/2,y:y-height+10,width,height});y-=height+13;
        paragraph(b.caption,{size:9,tone:muted,leading:14,gap:20});
      }
    }
  }

  // Cover: original logo, limited accent color, and a compact document-control block.
  page.drawRectangle({x:0,y:0,width:W,height:H,color:slate});
  drawBrandLogo(page,logos.bone,M,H-55,184,ice);
  page.drawRectangle({x:M,y:H-168,width:28,height:3,color:tone(palette.coral)});
  draw("SECURITY ASSESSMENT",M,H-203,10,ice,mono);
  const compact=(s:string,max:number)=>{const v=clean(s);return v.length>max?v.slice(0,max-3)+"...":v;};
  const title=compact(a.name,160),client=compact(a.client,80),chain=compact(a.chain,60);
  let titleSize=34;
  for(const size of [34,28,22,18]){titleSize=size;const titleHeight=wrapReportText(title,s=>measure(s,bold,size),CW).length*(size+8),other=wrapReportText(client,s=>measure(s,normal,11),CW).length*17+wrapReportText(chain,s=>measure(s,mono,8),CW).length*13+40;if(titleHeight+other<=H-258-250)break;}
  y=H-258;paragraph(title,{font:bold,size:titleSize,tone:ice,leading:titleSize+8,gap:24});
  paragraph(client,{size:11,tone:ice,leading:17,gap:10});
  if(chain)paragraph(chain,{font:mono,size:8,tone:mist,leading:13,gap:8});
  line(226,page,mist);
  draw("DOCUMENT CONTROL",M,207,7.5,mist,mono);
  draw("Version "+report.version,M,182,10,ice,bold);draw("Issued "+reportDate(report.createdAt),M+190,182,9,ice);
  draw("Review period",M,153,7.5,mist,mono);draw(reviewPeriod(a.startDate,a.endDate),M,135,9,ice);
  draw("FORTHASH / PROTOCOL SECURITY",M,49,7.5,mist,mono);draw("CONFIDENTIAL",W-M-93,49,8,ice,mono);

  // Contents is filled after pagination so every page number and destination is accurate.
  section="Contents";newPage();heading("Contents");
  const contentsRows:{key:string;title:string;index:number;page:PDFPage;top:number;lines:string[];height:number}[]=[];
  outline.forEach(([key,title],index)=>{
    const lines=wrapReportText(clean(title),s=>measure(s,normal,11),CW-85),height=Math.max(48,lines.length*17+24);
    if(y-height<BOTTOM){newPage();heading("Contents / continued");}
    contentsRows.push({key,title,index,page,top:y,lines,height});y-=height;
  });
  start("summary","Executive summary",number("summary"));
  paragraph(a.summary || "This snapshot records "+stats.total+" report-ready "+(stats.total===1?"finding":"findings")+" within the review scope and code snapshot documented in this report.");
  ensure(115);
  const cards=[["TOTAL FINDINGS",stats.total],["CRITICAL & HIGH UNRESOLVED",stats.urgent],["MARKED RESOLVED",stats.resolved]] as const;
  cards.forEach(([label,value],i)=>{const x=M+i*CW/3;draw(label,x+(i?12:0),y,6.8,graphite,mono);draw(String(value),x+(i?12:0),y-38,30,i===1&&value?severityColors.High:ink,bold);});
  y-=65;line(y);y-=28;
  subheading("Severity distribution");
  stats.bySeverity.forEach(({severity,count})=>{
    ensure(30);draw(severity,M,y,9,muted);page.drawRectangle({x:M+115,y:y-1,width:CW-176,height:6,color:panel});
    if(count)page.drawRectangle({x:M+115,y:y-1,width:(CW-176)*count/Math.max(1,stats.total),height:6,color:severityColors[severity]});
    draw(String(count),W-M-24,y-2,10,ink,bold);y-=29;
  });
  y-=15;paragraph(stats.unresolved+" unresolved / "+stats.resolved+" marked resolved. "+report.snapshot.excludedDrafts+" draft "+(report.snapshot.excludedDrafts===1?"finding":"findings")+" excluded.",{size:8.5,tone:muted});
  paragraph("Counts describe the recorded findings. They are not a security certification.",{size:8.5,tone:graphite});
  metadata([["Client",a.client],["Review period",reviewPeriod(a.startDate,a.endDate)],["Auditors",a.auditors],["Engagement status",a.status]]);

  start("scope","Scope & methodology",number("scope"));
  metadata([["Engagement",a.name],["Client",a.client],["Network / platform",a.chain],["Review period",reviewPeriod(a.startDate,a.endDate)],["Auditors",a.auditors],["Engagement status",a.status],["Repository",a.repository],["Code snapshot",a.commitHash],["Report generated",reportDate(report.createdAt)+" by "+report.author],["Report version","v"+report.version]]);
  subsection("Review boundaries",a.scope);
  subsection("Assessment approach",report.snapshot.templateVersion?assessmentApproach:(a.methodology||"Methodology not recorded."));
  if(report.snapshot.templateVersion&&a.methodology)subsection("Recorded methodology",a.methodology);

  for(const s of includedReportSections(a.reportContent,"overview"))await extraSection(s);

  start("index","Findings index",number("index"));
  paragraph("Findings are ordered by severity. Select any row to jump to the detailed finding.",{size:9,tone:muted});
  if(findings.length)table(["ID","Finding","Severity","Status","Page"],[60,CW-60-80-84-34,80,84,34],findings.map(f=>({cells:[findingCode(f.number),f.title,f.severity,f.status,""],target:f.id,pageColumn:true})));
  else paragraph("No report-ready findings were recorded in this snapshot. This alone is not an assessment conclusion.");

  findings.forEach((f,index)=>{
    section=findingCode(f.number);newPage();if(index===0)targets.set("details",page);targets.set(f.id,page);
    draw(number("details")+" / DETAILED FINDINGS",M,y,8,graphite,mono);y-=28;
    draw(findingCode(f.number),M,y,9,muted,mono);
    const severityWidth=measure(f.severity,bold,8.5)+20;
    page.drawRectangle({x:M+83,y:y-7,width:severityWidth,height:22,color:panel});
    draw(f.severity,M+93,y,8.5,severityColors[f.severity],bold);
    draw(f.status,M+105+severityWidth,y,8.5,muted,mono);y-=43;
    paragraph(f.title,{size:22,font:bold,leading:28,gap:20});
    metadata([["Location",f.location],["Category",f.category||"General"],["Reported by",f.author]]);
    subsection("Description",f.description);
    subsection("Impact",f.impact,{impact:true});
    subsection("Evidence / proof of concept",f.evidence,{code:true});
    if(f.codeSnippets?.length){ensure(110);subheading("Code evidence");f.codeSnippets.forEach(highlightedCode);}
    subsection("Recommendation",f.recommendation);
    subsection("Resolution notes",f.resolution);
  });
  if(!findings.length){start("details","Detailed findings",number("details"));paragraph("No detailed findings in this snapshot.");}

  start("remediation","Remediation log",number("remediation"));
  paragraph(stats.unresolved+" unresolved / "+stats.resolved+" marked resolved. Status and resolution notes reflect the saved snapshot.",{size:9,tone:muted});
  if(findings.length)table(["ID","Status","Finding & resolution notes"],[64,86,CW-150],findings.map(f=>({cells:[findingCode(f.number),f.status,f.title+"\n\n"+(f.resolution||"No resolution notes recorded.")],target:f.id})));
  else paragraph("No finding statuses to record.");
  paragraph("A status label does not substitute for verification evidence. Refer to each finding's resolution notes.",{size:8.5,tone:graphite});

  for(const s of includedReportSections(a.reportContent,"appendix"))await extraSection(s);

  start("guide","Reading this report",number("guide"));
  subheading("Severity guide");paragraph("Severity is assigned by the reviewer in the context of the documented impact and scope.",{size:9,tone:muted});
  table(["Severity","Interpretation"],[100,CW-100],severityGuide.map(([key,value])=>({cells:[key,value]})));
  subheading("Status guide");table(["Status","Interpretation"],[100,CW-100],statusGuide.map(([key,value])=>({cells:[key,value]})));
  subsection("Assessment limitations",reportLimitations);

  // Draw the contents only after all section destinations exist.
  contentsRows.forEach(({key,index,page:tocPage,top,lines,height})=>{
    const destination=targets.get(key)!;
    draw(String(index+1).padStart(2,"0"),M,top,9,graphite,mono,tocPage);
    lines.forEach((row,i)=>draw(row,M+46,top-i*17,11,ink,normal,tocPage));
    const pageNumber=String(doc.getPages().indexOf(destination)+1);
    draw(pageNumber,W-M-measure(pageNumber,mono,10),top,10,ink,mono,tocPage);
    line(top-height+16,tocPage);link(tocPage,M,top+14,CW,height,key);
  });
  doc.getPages().forEach((p,index)=>{
    if(index===0)return;line(56,p);
    draw("FORTHASH / CONFIDENTIAL",M,37,7.2,graphite,mono,p);
    const pageNumber=String(index+1)+" / "+doc.getPageCount();draw(pageNumber,W-M-measure(pageNumber,mono,7.2),37,7.2,graphite,mono,p);
  });
  deferred.forEach(action=>action());
  return doc.save();
}
export function reportFilename(report:Report) {
  const name=report.snapshot.engagement.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"assessment";
  return "forthash-"+name+"-v"+report.version+".pdf";
}
export async function downloadReportPdf(report:Report) {
  const bytes=await buildReportPdf(report),blob=new Blob([new Uint8Array(bytes)],{type:"application/pdf"}),url=URL.createObjectURL(blob);
  const link=document.createElement("a");link.href=url;link.download=reportFilename(report);document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
