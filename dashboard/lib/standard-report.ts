import {findingCode,findingCategories,severities,type Engagement,type Finding} from "./audit-types";
import type {ReportSection,ReportBlock} from "./report-content";
import {sectionPresets} from "./report-content";

export const standardTemplateVersion="forthash-standard-v1" as const;
export const assessmentApproach="This report documents findings within the recorded scope and code snapshot. Each finding records its description, impact, evidence, recommendation and remediation status. Draft findings are excluded. Resolution notes describe the verification evidence recorded by the auditor.";
export const categoryDescriptions:Record<typeof findingCategories[number],string>={
  "General":"An observation that has not been assigned a more specific category.",
  "Access control":"Authorization, privilege boundaries and administrative permissions.",
  "Reentrancy":"Unexpected re-entry across external calls or shared state.",
  "Arithmetic":"Numeric bounds, rounding, precision and overflow behavior.",
  "Logic":"Incorrect state transitions, invariants or protocol behavior.",
  "Input validation":"Missing or incorrect checks on inputs and external data.",
  "Denial of service":"Conditions that prevent intended operations or exhaust resources.",
  "Oracle":"External price feeds, data freshness and trust assumptions.",
  "Cryptography":"Proof verification, signatures, hashes and cryptographic assumptions.",
  "Token integration":"Token transfers, approvals, supply behavior and integration assumptions.",
  "Code quality":"Maintainability, clarity and engineering improvements.",
  "Testing":"Test coverage, assertions and reproducibility observations.",
  "Documentation":"Specifications, comments and documented behavior.",
};
export function generatedSummary(a:Engagement,findings:Finding[]){
  const counts=severities.map(s=>[s,findings.filter(f=>f.severity===s).length] as const).filter(([,n])=>n).map(([s,n])=>`${n} ${s.toLowerCase()}`).join(", ");
  const open=findings.filter(f=>f.status!=="Resolved"),urgent=open.filter(f=>["Critical","High"].includes(f.severity));
  const resolved=findings.length-open.length;
  return `This assessment snapshot documents ${findings.length} ${findings.length===1?"finding":"findings"} for ${a.client} within the defined scope${counts?`: ${counts}`:""}. ${open.length} ${open.length===1?"remains":"remain"} unresolved and ${resolved} ${resolved===1?"is":"are"} marked resolved. ${urgent.length} unresolved critical or high severity ${urgent.length===1?"finding requires":"findings require"} priority attention. The findings and recorded evidence define the conclusions of this report; no assessment of components outside the scope is implied.`;
}
export function standardReportContent(a:Engagement,findings:Finding[]):ReportSection[]{
  const category=(f:Finding)=>f.category || "General";
  return sectionPresets.map(p=>{
    const id="standard-"+p.kind;let index=0;const blocks:ReportBlock[]=[];
    const text=(value:string,heading="")=>blocks.push({id:id+"-"+index++,type:"text",heading,text:value});
    const table=(headers:string[],rows:string[][],caption="")=>{if(rows.length)blocks.push({id:id+"-"+index++,type:"table",caption,headers,rows});};
    const refs=(list:Finding[])=>list.map(f=>`${findingCode(f.number)} / ${f.title}`);
    const period=[a.startDate,a.endDate].filter(Boolean).join(" to ") || "Not recorded";
    if(p.kind==="project-dashboard"){
      table(["Project attribute","Recorded value"],[["Client",a.client],["Network / platform",a.chain||"Not recorded"],["Review period",period],["Auditors",a.auditors||"Not recorded"],["Repository",a.repository||"Not recorded"],["Reviewed commit",a.commitHash||"Not recorded"],["Engagement status",a.status],["Included findings",String(findings.length)],["Open or acknowledged",String(findings.filter(f=>f.status!=="Resolved").length)],["Marked resolved",String(findings.filter(f=>f.status==="Resolved").length)]]);
    }else if(p.kind==="engagement-goals"){
      text("Identify and document vulnerabilities within the agreed review scope. Explain their impact with supporting evidence, recommend remediation and record the verification of fixes.");
      text(a.scope,"Review boundary");
    }else if(p.kind==="code-maturity"){
      text("This section summarizes engineering observations recorded in findings. A codebase-wide maturity rating has not been recorded. Areas without documented findings are not treated as reviewed or passed.");
      const areas:[[string,string[]],[string,string[]],[string,string[]],[string,string[]]]=[["Defensive programming",["Access control","Reentrancy","Arithmetic","Logic","Input validation"]],["Testing",["Testing"]],["Maintainability",["Code quality"]],["Documentation",["Documentation"]]];
      table(["Engineering area","Recorded observations","Remediation"],areas.map(([name,categories])=>{
        const list=findings.filter(f=>categories.includes(category(f)));
        return [name,list.length?refs(list).join("\n"):"Not assessed",list.length?`${list.filter(f=>f.status!=="Resolved").length} unresolved / ${list.filter(f=>f.status==="Resolved").length} marked resolved`:"No separate assessment recorded"];
      }));
    }else if(p.kind==="recommendations-summary"){
      text("Recommendations are reproduced from the included findings in severity order.");
      table(["Finding","Severity","Recommendation"],findings.map(f=>[`${findingCode(f.number)} / ${f.title}`,f.severity,f.recommendation]));
      if(!findings.length)text("No report-ready findings were recorded in this snapshot.");
    }else if(p.kind==="vulnerability-classifications"){
      table(["Category","Definition","Findings"],findingCategories.map(c=>[c,categoryDescriptions[c],String(findings.filter(f=>category(f)===c).length)]));
      text("Categories describe the type of observation. Severity describes its documented impact. A zero count does not establish that a category was tested.");
    }else if(p.kind==="maturity-classifications"){
      table(["Evidence state","Meaning"],[["Documented observation","One or more included findings describe an issue in the engineering area."],["Remediation recorded","An auditor marked a finding resolved; its resolution notes provide the recorded verification."],["Not assessed","No separate evaluation is recorded for the area. This does not mean the area meets a maturity standard."]]);
      text("Maturity grades are not inferred from finding counts, severity or a lack of findings.");
    }else if(p.kind==="token-checklist"){
      text("The checklist below defines token integration considerations. Individual check results are not captured by the findings workflow, so they remain not assessed. Related findings are listed separately and do not establish that every checklist item was tested.");
      table(["Integration consideration","Check result"],["Transfer return values and failed transfers","Fees, rebasing and balance accounting","Approvals, allowances and callbacks","Decimals, rounding and amount normalization","Token identity, upgradeability and trust assumptions","Supply changes, pausing and restricted transfers"].map(item=>[item,"Not assessed"]));
      const related=findings.filter(f=>category(f)==="Token integration");
      table(["Related finding","Status","Recommendation"],related.map(f=>[`${findingCode(f.number)} / ${f.title}`,f.status,f.recommendation]),"Documented token integration observations");
      if(!related.length)text("No findings classified as token integration were recorded in this snapshot.");
    }else if(p.kind==="code-quality"){
      const related=findings.filter(f=>["Code quality","Testing","Documentation"].includes(category(f)));
      table(["Finding","Area","Recommendation"],related.map(f=>[`${findingCode(f.number)} / ${f.title}`,category(f),f.recommendation]));
      if(!related.length)text("No findings classified as code quality, testing or documentation were recorded. This is not a separate code quality assessment.");
    }else if(p.kind==="fix-log"){
      table(["Finding","Status","Last finding update"],findings.map(f=>[`${findingCode(f.number)} / ${f.title}`,f.status,f.updatedAt.slice(0,10)]));
      text("The update date is the last edit to the finding, not necessarily the date of a fix. Resolution evidence appears in the detailed fix log.");
    }else if(p.kind==="detailed-fix-log"){
      findings.forEach(f=>text(`Status: ${f.status}\nLocation: ${f.location||"Not recorded"}\n\n${f.resolution||"No resolution notes recorded."}`,`${findingCode(f.number)} / ${f.title}`));
      if(!findings.length)text("No finding statuses or resolution notes to record.");
    }
    return {id,kind:p.kind,title:p.title,position:p.position,enabled:true,blocks};
  });
}
