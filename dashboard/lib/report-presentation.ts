import { includedReportSections, type ReportSection, type ReportBlock } from "./report-content";
import { findingCode, severities, type Report } from "./audit-types";

export const reportSections = [
  ["summary", "Executive summary"],
  ["scope", "Scope & methodology"],
  ["index", "Findings index"],
  ["details", "Detailed findings"],
  ["remediation", "Remediation log"],
  ["guide", "Reading this report"],
] as const;

export const severityGuide = [
  ["Critical", "Severe impact on assets or core system control. Requires urgent attention."],
  ["High", "Material loss, unauthorized privileges, or substantial disruption."],
  ["Medium", "Meaningful impact under specific conditions or within a limited part of the system."],
  ["Low", "Limited security impact or a narrow failure condition."],
  ["Informational", "A best-practice or clarity observation without a demonstrated direct security impact."],
] as const;

export const statusGuide = [
  ["Open", "The finding remains open in the saved report snapshot."],
  ["Acknowledged", "The finding has been acknowledged; this does not mean it has been remediated."],
  ["Resolved", "The auditor has marked the finding resolved. Read the resolution notes for the recorded evidence."],
] as const;

export const reportLimitations = "This assessment applies to the recorded scope and code snapshot. Findings reflect the evidence documented by the reviewers. A security review does not guarantee the absence of vulnerabilities. Changes to the system after the reviewed snapshot require further assessment.";

export function reportStats(report: Report) {
  const findings = report.snapshot.findings;
  return {
    total: findings.length,
    unresolved: findings.filter(f => f.status !== "Resolved").length,
    urgent: findings.filter(f => (f.severity === "Critical" || f.severity === "High") && f.status !== "Resolved").length,
    resolved: findings.filter(f => f.status === "Resolved").length,
    bySeverity: severities.map(severity => ({ severity, count: findings.filter(f => f.severity === severity).length })),
  };
}

export const reportDate = (value: string) => value ? new Date(`${value.slice(0,10)}T12:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "Not recorded";
export const reviewPeriod = (start: string, end: string) => [start, end].filter(Boolean).map(reportDate).join(" to ") || "Not recorded";

export function reportOutline(report:Report):[string,string][] {
  const content=report.snapshot.engagement.reportContent;
  return [reportSections[0],reportSections[1],...includedReportSections(content,"overview").map(s=>[s.id,s.title] as [string,string]),reportSections[2],reportSections[3],reportSections[4],...includedReportSections(content,"appendix").map(s=>[s.id,s.title] as [string,string]),reportSections[5]].map(([key,title])=>[key,title]);
}
export function automaticSectionBlocks(section:ReportSection,report:Report):ReportBlock[] {
  if(report.snapshot.templateVersion)return [];
  const a=report.snapshot.engagement,findings=report.snapshot.findings,stats=reportStats(report);
  let headers:string[]=[],rows:string[][]=[];
  if(section.kind==="project-dashboard"){
    headers=["Project attribute","Recorded value"];
    rows=[["Client",a.client],["Review period",reviewPeriod(a.startDate,a.endDate)],["Auditors",a.auditors],["Repository",a.repository||"Not recorded"],["Reviewed commit",a.commitHash||"Not recorded"],["Engagement status",a.status],["Findings",String(stats.total)],["Critical and high unresolved",String(stats.urgent)],["Marked resolved",String(stats.resolved)]];
  }else if(section.kind==="recommendations-summary"){
    headers=["Finding","Severity","Recommendation"];
    rows=findings.map(f=>[findingCode(f.number)+" / "+f.title,f.severity,f.recommendation]);
  }else if(section.kind==="fix-log"){
    headers=["Finding","Status","Location"];
    rows=findings.map(f=>[findingCode(f.number)+" / "+f.title,f.status,f.location||"Not recorded"]);
  }else if(section.kind==="detailed-fix-log"){
    headers=["Finding","Status","Verification / resolution notes"];
    rows=findings.map(f=>[findingCode(f.number)+" / "+f.title,f.status,f.resolution||"No resolution notes recorded."]);
  }
  if(!headers.length)return [];
  if(!rows.length)return [{id:section.id+"-empty",type:"text",heading:"",text:"No report-ready findings in this snapshot."}];
  return [{id:section.id+"-automatic",type:"table",caption:"",headers,rows}];
}
