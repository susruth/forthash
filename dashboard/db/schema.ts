import { sqliteTable, text, integer, uniqueIndex } from "drizzle-orm/sqlite-core";
export const engagements = sqliteTable("engagements", {
  id:text("id").primaryKey(), name:text("name").notNull(), client:text("client").notNull(),
  chain:text("chain").notNull(), repository:text("repository").notNull(), commitHash:text("commit_hash").notNull(),
  scope:text("scope").notNull(), methodology:text("methodology").notNull(), summary:text("summary").notNull(),
  startDate:text("start_date").notNull(), endDate:text("end_date").notNull(), auditors:text("auditors").notNull(),
  reportContent:text("report_content").notNull().default("[]"),
  status:text("status").notNull(), revision:integer("revision").notNull().default(1),
  nextFinding:integer("next_finding").notNull().default(1), nextReport:integer("next_report").notNull().default(1),
  createdBy:text("created_by").notNull(), createdAt:text("created_at").notNull(), updatedAt:text("updated_at").notNull(),
});
export const findings = sqliteTable("findings", {
  id:text("id").primaryKey(), engagementId:text("engagement_id").notNull().references(()=>engagements.id),
  category:text("category").notNull().default("General"),
  number:integer("number").notNull(), title:text("title").notNull(), severity:text("severity").notNull(),
  status:text("status").notNull(), location:text("location").notNull(), description:text("description").notNull(),
  impact:text("impact").notNull(), evidence:text("evidence").notNull(), recommendation:text("recommendation").notNull(),
  codeSnippets:text("code_snippets").notNull().default("[]"),
  resolution:text("resolution").notNull(), revision:integer("revision").notNull().default(1),
  createdBy:text("created_by").notNull(), author:text("author").notNull(), updatedBy:text("updated_by").notNull(),
  createdAt:text("created_at").notNull(), updatedAt:text("updated_at").notNull(),
}, t=>[uniqueIndex("idx_findings_engagement_number").on(t.engagementId,t.number)]);
export const reports = sqliteTable("reports", {
  id:text("id").primaryKey(), engagementId:text("engagement_id").notNull().references(()=>engagements.id),
  version:integer("version").notNull(), snapshot:text("snapshot").notNull(), findingCount:integer("finding_count").notNull(),
  createdBy:text("created_by").notNull(), author:text("author").notNull(), createdAt:text("created_at").notNull(),
}, t=>[uniqueIndex("idx_reports_engagement_version").on(t.engagementId,t.version)]);
