"use client";

import { assessmentApproach } from "@/lib/standard-report";
import EvidenceCode from "@/components/evidence-code";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { findingCode, type Report } from "@/lib/audit-types";
import { reportDate, reportLimitations, reportOutline, automaticSectionBlocks, reportStats, reviewPeriod, severityGuide, statusGuide } from "@/lib/report-presentation";

import { includedReportSections, type ReportSection } from "@/lib/report-content";

export default function ReportPreview({ report }: { report: Report }) {
  const { engagement: a, findings } = report.snapshot;
  const stats = reportStats(report), outline=reportOutline(report);
  const number=(key:string)=>String(outline.findIndex(s=>s[0]===key)+1).padStart(2,"0");
  const anchor = (section: string) => `report-${report.id}-${section}`;
  const severityBadge = (value: string) => <Badge variant="outline" className={`severity severity-${value.toLowerCase()}`}>{value}</Badge>;
  const statusBadge = (value: string) => <Badge variant="outline" className={`state state-${value.toLowerCase()}`}>{value}</Badge>;
  const sectionHeading = (number: string, title: string) => <div className="report-section-heading"><span>{number}</span><h3>{title}</h3></div>;

  const extraSection=(s:ReportSection)=><section id={anchor(s.id)} key={s.id}>
    {sectionHeading(number(s.id),s.title)}
    {[...automaticSectionBlocks(s,report),...s.blocks].map(b=><div className="report-content-block" key={b.id}>
      {b.type==="text"&&<>{b.heading&&<h4>{b.heading}</h4>}<p>{b.text}</p></>}
      {b.type==="table"&&<>{b.caption&&<p className="report-block-caption">{b.caption}</p>}<div className="report-index-table report-custom-table"><Table><TableHeader><TableRow>{b.headers.map((h,i)=><TableHead key={i}>{h}</TableHead>)}</TableRow></TableHeader><TableBody>{b.rows.map((r,i)=><TableRow key={i}>{r.map((c,j)=><TableCell key={j}>{c}</TableCell>)}</TableRow>)}</TableBody></Table></div></>}
      {b.type==="figure"&&<figure className="report-content-figure"><img src={b.dataUrl} alt={b.alt}/><figcaption>{b.caption}</figcaption></figure>}
      {b.type==="code"&&<>{b.caption&&<h4>{b.caption}</h4>}<EvidenceCode snippet={b.snippet}/></>}
    </div>)}
  </section>;
  return <article className="report-preview report-format-two">
    <header className="report-cover">
      <div className="report-brand"><img src="/brand/Logo/Horizontal_Bone.svg" alt="FORTHASH" width="434" height="80"/></div>
      <p className="eyebrow">Security assessment</p>
      <h2>{a.name}</h2>
      <p>{a.client}{a.chain && ` / ${a.chain}`}</p>
      <div className="report-cover-meta"><span>Version {report.version} / {reportDate(report.createdAt)}</span><span>Confidential</span></div>
    </header>
    <nav className="report-contents" aria-label="Report contents">
      <p className="eyebrow">In this report</p>
      <ol>{outline.map(([key, title], i) => <li key={key}><a href={`#${anchor(key)}`}><span>{String(i+1).padStart(2,"0")}</span>{title}<span aria-hidden="true">↗</span></a></li>)}</ol>
    </nav>
    <div className="report-body">
      <section id={anchor("summary")}>
        {sectionHeading(number("summary"), "Executive summary")}
        <p>{a.summary || `This snapshot records ${stats.total} report-ready ${stats.total === 1 ? "finding" : "findings"} within the review scope and code snapshot listed below.`}</p>
        <div className="report-key-metrics">
          <div><span>Total findings</span><strong>{stats.total}</strong></div>
          <div><span>Critical & high unresolved</span><strong className={stats.urgent ? "report-urgent" : ""}>{stats.urgent}</strong></div>
          <div><span>Marked resolved</span><strong>{stats.resolved}</strong></div>
        </div>
        <div className="report-severity-summary">{stats.bySeverity.map(({severity,count}) => <div key={severity}>{severityBadge(severity)}<strong>{count}</strong></div>)}</div>
        <p className="report-note">{report.snapshot.excludedDrafts} draft {report.snapshot.excludedDrafts === 1 ? "finding" : "findings"} excluded. Counts describe this snapshot; they are not a security certification.</p>
      </section>
      <section id={anchor("scope")}>
        {sectionHeading(number("scope"), "Scope & methodology")}
        <dl className="report-facts">{[
          ["Engagement", a.name], ["Client", a.client], ["Network / platform", a.chain], ["Review period", reviewPeriod(a.startDate,a.endDate)],
          ["Auditors", a.auditors], ["Engagement status", a.status], ["Repository", a.repository], ["Code snapshot", a.commitHash],
          ["Report generated", `${reportDate(report.createdAt)} by ${report.author}`], ["Report version", `v${report.version}`],
        ].map(([key,value]) => <div key={key}><dt>{key}</dt><dd className={key === "Code snapshot" || key === "Repository" ? "report-mono" : ""}>{value || "Not recorded"}</dd></div>)}</dl>
        <h4>Review boundaries</h4><p>{a.scope}</p>
        <h4>Assessment approach</h4><p>{report.snapshot.templateVersion?assessmentApproach:(a.methodology||"Methodology not recorded.")}</p>{report.snapshot.templateVersion&&a.methodology&&<><h4>Recorded methodology</h4><p>{a.methodology}</p></>}
      </section>
      {includedReportSections(a.reportContent,"overview").map(extraSection)}
      <section id={anchor("index")}>
        {sectionHeading(number("index"), "Findings index")}
        <p className="report-note">Select a finding to jump to its evidence and recommendation.</p>
        {findings.length ? <div className="report-index-table"><Table><TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Finding</TableHead><TableHead>Severity</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{findings.map(f => <TableRow key={f.id}><TableCell className="report-mono">{findingCode(f.number)}</TableCell><TableCell><a href={`#${anchor(f.id)}`}>{f.title}</a></TableCell><TableCell>{severityBadge(f.severity)}</TableCell><TableCell>{statusBadge(f.status)}</TableCell></TableRow>)}</TableBody></Table></div> : <p>No report-ready findings were recorded. This alone is not an assessment conclusion.</p>}
      </section>
      <section id={anchor("details")}>
        {sectionHeading(number("details"), "Detailed findings")}
        {findings.map(f => <article key={f.id} id={anchor(f.id)} className="report-finding">
          <div className="report-finding-meta"><span className="finding-code">{findingCode(f.number)}</span>{severityBadge(f.severity)}{statusBadge(f.status)}</div>
          <h3>{f.title}</h3>
          <dl className="report-finding-context"><div><dt>Location</dt><dd className="report-mono">{f.location || "Not recorded"}</dd></div><div><dt>Category</dt><dd>{f.category||"General"}</dd></div><div><dt>Reported by</dt><dd>{f.author || "Not recorded"}</dd></div></dl>
          {([["Description", f.description], ["Impact", f.impact]]).filter(([,value]) => value).map(([key,value]) => <div key={key} className={key === "Impact" ? "report-impact" : ""}><h4>{key}</h4><p>{value}</p></div>)}
          {f.evidence && <div><h4>Evidence / proof of concept</h4><pre>{f.evidence}</pre></div>}
          {!!f.codeSnippets?.length && <div className="report-code-evidence"><h4>Code evidence</h4>{f.codeSnippets.map(snippet=><EvidenceCode key={snippet.id} snippet={snippet}/>)}</div>}
          {([["Recommendation", f.recommendation], ["Resolution notes", f.resolution]]).filter(([,value])=>value).map(([key,value])=><div key={key}><h4>{key}</h4><p>{value}</p></div>)}
          <a className="report-back-link" href={`#${anchor("index")}`}>Back to findings index ↑</a>
        </article>)}
        {!findings.length && <p>No detailed findings in this snapshot.</p>}
      </section>
      <section id={anchor("remediation")}>
        {sectionHeading(number("remediation"), "Remediation log")}
        <p className="report-note">{stats.unresolved} unresolved / {stats.resolved} marked resolved. Status and notes reflect the saved snapshot.</p>
        {findings.length ? <div className="report-remediation-list">{findings.map(f => <div key={f.id}><div><a className="report-mono" href={`#${anchor(f.id)}`}>{findingCode(f.number)}</a>{statusBadge(f.status)}</div><strong>{f.title}</strong><p>{f.resolution || "No resolution notes recorded."}</p></div>)}</div> : <p>No finding statuses to record.</p>}
      </section>
      {includedReportSections(a.reportContent,"appendix").map(extraSection)}
      <section id={anchor("guide")}>
        {sectionHeading(number("guide"), "Reading this report")}
        <h4>Severity guide</h4><p className="report-note">Severity is assigned by the reviewer in the context of the documented impact and scope.</p>
        <dl className="report-guide">{severityGuide.map(([key,value]) => <div key={key}><dt>{severityBadge(key)}</dt><dd>{value}</dd></div>)}</dl>
        <h4>Status guide</h4><dl className="report-guide">{statusGuide.map(([key,value]) => <div key={key}><dt>{statusBadge(key)}</dt><dd>{value}</dd></div>)}</dl>
        <h4>Assessment limitations</h4><p>{reportLimitations}</p>
      </section>
    </div>
    <footer className="report-document-footer"><span>FORTHASH / Protocol security</span><span>Report v{report.version} / Confidential</span></footer>
  </article>;
}
