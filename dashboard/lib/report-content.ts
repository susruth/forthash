import type { CodeSnippet } from "./evidence-code";

export type ReportBlock =
  | {id:string;type:"text";heading:string;text:string}
  | {id:string;type:"table";caption:string;headers:string[];rows:string[][]}
  | {id:string;type:"figure";caption:string;alt:string;dataUrl:string}
  | {id:string;type:"code";caption:string;snippet:CodeSnippet};
export type ReportSection = {id:string;kind:string;title:string;position:"overview"|"appendix";enabled:boolean;blocks:ReportBlock[]};
export const sectionPresets = [
  {kind:"project-dashboard",title:"Project dashboard",position:"overview",help:"Engagement details and finding counts are included automatically."},
  {kind:"engagement-goals",title:"Engagement goals",position:"overview",help:"Document the objectives and security questions the review addressed."},
  {kind:"code-maturity",title:"Code maturity evaluation",position:"overview",help:"Record ratings, rationale and evidence for the reviewed codebase."},
  {kind:"recommendations-summary",title:"Recommendations summary",position:"overview",help:"Finding recommendations are included automatically. Add wider recommendations here."},
  {kind:"vulnerability-classifications",title:"Vulnerability classifications",position:"appendix",help:"Define vulnerability categories and how they were assigned."},
  {kind:"maturity-classifications",title:"Code maturity classifications",position:"appendix",help:"Define the rating scale used in the maturity evaluation."},
  {kind:"token-checklist",title:"Token integration checklist",position:"appendix",help:"Record token behavior, integration checks, results and exceptions."},
  {kind:"code-quality",title:"Code quality recommendations",position:"appendix",help:"Document maintainability, testing and engineering improvements."},
  {kind:"fix-log",title:"Fix log",position:"appendix",help:"Finding statuses are included automatically. Add remediation dates and reviewed commits."},
  {kind:"detailed-fix-log",title:"Detailed fix log",position:"appendix",help:"Finding resolution notes are included automatically. Add verification evidence."},
] as const;
export const automaticSectionKinds = ["project-dashboard","recommendations-summary","fix-log","detailed-fix-log"];
export function newReportSection(preset?:typeof sectionPresets[number]):ReportSection {
  return {id:crypto.randomUUID(),kind:preset?.kind || "custom",title:preset?.title || "Custom appendix",position:preset?.position || "appendix",enabled:false,blocks:[]};
}
export function includedReportSections(content:ReportSection[]|undefined,position?:ReportSection["position"]) {
  return (content || []).filter(s=>s.enabled&&(!position||s.position===position));
}
