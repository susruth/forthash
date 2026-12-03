import { env } from "cloudflare:workers";
import type { Finding, Engagement } from "./audit-types";
export function auditDb():D1Database {if(!env.DB)throw new Error("Audit database unavailable");return env.DB;}
export const engagementColumns=`id,name,client,chain,repository,commit_hash AS commitHash,scope,methodology,summary,start_date AS startDate,end_date AS endDate,auditors,status,report_content AS reportContentJson,revision,created_by AS createdBy,created_at AS createdAt,updated_at AS updatedAt`;
export const engagementListColumns=engagementColumns.replace(",report_content AS reportContentJson","");
export const findingColumns=`id,engagement_id AS engagementId,number,title,category,severity,status,location,description,impact,evidence,code_snippets AS codeSnippetsJson,recommendation,resolution,revision,created_by AS createdBy,author,updated_by AS updatedBy,created_at AS createdAt,updated_at AS updatedAt`;
export function readFinding(row: unknown): Finding {
  const {codeSnippetsJson,...finding}=row as Record<string, unknown>;
  return {...finding,codeSnippets:JSON.parse(String(codeSnippetsJson || "[]"))} as Finding;
}
export const reportColumns=`id,engagement_id AS engagementId,version,finding_count AS findingCount,author,created_at AS createdAt`;

export function readEngagement(row: unknown): Engagement {
  const {reportContentJson,...engagement}=row as Record<string,unknown>;
  return {...engagement,reportContent:JSON.parse(String(reportContentJson || "[]"))} as Engagement;
}
