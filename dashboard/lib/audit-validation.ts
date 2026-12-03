import { z } from "zod";
import { severities, findingCategories, findingStatuses, engagementStatuses } from "./audit-types";
import { codeLanguages, normalizeCode } from "./evidence-code";
const short=z.string().trim().max(240), paragraph=z.string().trim().max(16000);
const date=z.string().refine(v=>!v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v),"Use a valid date.");
export const engagementSchema=z.object({
  name:short.min(1,"Enter the engagement name."),client:short.min(1,"Enter the client name."),chain:short,
  repository:z.string().trim().max(1000).refine(v=>!v || /^https?:\/\//i.test(v),"Use an http or https repository URL."),
  commitHash:z.string().trim().max(140),scope:paragraph,methodology:paragraph,summary:paragraph,
  startDate:date,endDate:date,auditors:z.string().trim().max(2000),status:z.enum(engagementStatuses),
}).refine(v=>!v.startDate || !v.endDate || v.startDate<=v.endDate,{path:["endDate"],message:"End date must be after the start date."});
export const codeSnippetSchema=z.object({
  id:z.string().uuid(), filename:z.string().trim().max(500), language:z.enum(codeLanguages),
  code:z.string().max(16000).min(1,"Paste code or remove the empty snippet.").transform(normalizeCode),
  startLine:z.number().int().min(1).max(999999), highlightedLines:z.array(z.number().int().positive()).max(2000),
}).superRefine((v,ctx)=>{
  const count=v.code.split("\n").length;
  if(count>2000)ctx.addIssue({code:z.ZodIssueCode.custom,path:["code"],message:"A snippet can contain up to 2,000 lines."});
  if(v.startLine+count-1>999999)ctx.addIssue({code:z.ZodIssueCode.custom,path:["startLine"],message:"Source line numbers must be below 1,000,000."});
  if(v.highlightedLines.some(n=>n>count))ctx.addIssue({code:z.ZodIssueCode.custom,path:["highlightedLines"],message:"Select lines within the snippet."});
}).transform(v=>({...v,highlightedLines:[...new Set(v.highlightedLines)].sort((a,b)=>a-b)}));
export const findingSchema=z.object({
  title:short.min(1,"Enter a finding title."),category:z.enum(findingCategories).default("General"),severity:z.enum(severities),status:z.enum(findingStatuses),
  location:z.string().trim().max(1000),description:paragraph,impact:paragraph,evidence:paragraph,codeSnippets:z.array(codeSnippetSchema).max(6,"Use up to six code snippets per finding.").default([]),recommendation:paragraph,resolution:paragraph,
}).superRefine((v,ctx)=>{
  if(v.codeSnippets.reduce((n,s)=>n+s.code.length,0)>60000)ctx.addIssue({code:z.ZodIssueCode.custom,path:["codeSnippets"],message:"Keep the combined code evidence below 60,000 characters."});
  if(v.status!=="Draft")for(const key of ["description","impact","recommendation"] as const)
    if(!v[key])ctx.addIssue({code:z.ZodIssueCode.custom,path:[key],message:`Add ${key} before marking this finding ready.`});
});
export const revisionSchema=z.number().int().positive();

const blockTitle=z.string().trim().max(240);
const imageData=z.string().max(280000).regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/, "Upload a PNG or JPEG figure.").refine(v=>{
  try{const raw=atob(v.split(",")[1]);
  return v.startsWith("data:image/png")?raw.startsWith("\x89PNG\r\n\x1a\n"):raw.startsWith("\xff\xd8\xff");}catch{return false;}
},"The figure file does not match its image format.");
export const reportBlockSchema=z.discriminatedUnion("type",[
  z.object({id:z.string().uuid(),type:z.literal("text"),heading:blockTitle,text:paragraph.min(1,"Write the text block or remove it.")}),
  z.object({id:z.string().uuid(),type:z.literal("table"),caption:blockTitle,headers:z.array(z.string().trim().min(1,"Name each table column.").max(120)).min(1).max(6),rows:z.array(z.array(z.string().max(2000)).min(1).max(6)).min(1,"Add a table row.").max(100)}),
  z.object({id:z.string().uuid(),type:z.literal("figure"),caption:blockTitle.min(1,"Add a figure caption."),alt:z.string().trim().min(1,"Describe the figure.").max(1000),dataUrl:imageData}),
  z.object({id:z.string().uuid(),type:z.literal("code"),caption:blockTitle,snippet:codeSnippetSchema}),
]);
export const reportContentSchema=z.array(z.object({
  id:z.string().uuid(),kind:z.enum(["custom","project-dashboard","engagement-goals","code-maturity","recommendations-summary","vulnerability-classifications","maturity-classifications","token-checklist","code-quality","fix-log","detailed-fix-log"]),
  title:z.string().trim().min(1,"Name the report section.").max(120),position:z.enum(["overview","appendix"]),enabled:z.boolean(),blocks:z.array(reportBlockSchema).max(40),
})).max(24,"Use up to 24 additional sections.").superRefine((sections,ctx)=>{
  if(new Set(sections.map(s=>s.id)).size!==sections.length)ctx.addIssue({code:z.ZodIssueCode.custom,message:"Section IDs must be unique."});
  const blockIds=sections.flatMap(s=>s.blocks.map(b=>b.id));
  if(new Set(blockIds).size!==blockIds.length)ctx.addIssue({code:z.ZodIssueCode.custom,message:"Block IDs must be unique."});
  sections.forEach((s,i)=>s.blocks.forEach((b,j)=>{
    if(b.type==="table"&&b.rows.some(row=>row.length!==b.headers.length))ctx.addIssue({code:z.ZodIssueCode.custom,path:[i,"blocks",j,"rows"],message:"Each table row must match its columns."});
  }));
  if(new TextEncoder().encode(JSON.stringify(sections)).byteLength>1000000)ctx.addIssue({code:z.ZodIssueCode.custom,message:"Keep report sections below 1 MB. Use smaller figures or shorter content."});
});
