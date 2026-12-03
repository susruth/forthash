import { getChatGPTUser } from "@/app/chatgpt-auth";
import { auditDb,engagementColumns,engagementListColumns,findingColumns,reportColumns,readFinding,readEngagement } from "@/lib/audit-store";
import { engagementSchema,findingSchema,revisionSchema } from "@/lib/audit-validation";
import { severities,type Engagement,type Finding,type ReportSnapshot } from "@/lib/audit-types";
import { generatedSummary, standardReportContent, standardTemplateVersion } from "@/lib/standard-report";
import { z } from "zod";
export const dynamic="force-dynamic";
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
class ApiError extends Error {constructor(message:string,public status:number){super(message)}}
async function body(req:Request){
  if(!req.headers.get("content-type")?.includes("application/json"))throw new ApiError("Use a JSON request.",415);
  if(Number(req.headers.get("content-length")||0)>1200000)throw new ApiError("This entry is too large.",413);
  const reader=req.body?.getReader(),decoder=new TextDecoder();let raw="",total=0;
  if(reader){for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>1200000){await reader.cancel();throw new ApiError("This entry is too large.",413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();}
  try{return JSON.parse(raw)}catch{throw new ApiError("Invalid request.",400)}
}
async function handle(req:Request){
  try{
    const user=await getChatGPTUser();if(!user)return json({error:"Sign in to access the audit workspace."},401);
    if(req.method!=="GET"){const origin=req.headers.get("origin");if(origin && origin!==new URL(req.url).origin)throw new ApiError("Request origin is not allowed.",403);}
    const db=auditDb(),path=new URL(req.url).pathname.replace(/^\/api\/audit\/?/,"").split("/").filter(Boolean),now=new Date().toISOString();
    if(!path.length && req.method==="GET"){
      const audits=await db.prepare(`SELECT ${engagementListColumns},(SELECT COUNT(*) FROM findings f WHERE f.engagement_id=engagements.id) AS findingCount,(SELECT COUNT(*) FROM reports r WHERE r.engagement_id=engagements.id) AS reportCount FROM engagements ORDER BY created_at DESC`).all<Engagement>();return json({engagements:audits.results.map(readEngagement)});
    }
    if(!path.length && req.method==="POST"){
      const v=engagementSchema.parse(await body(req)),id=crypto.randomUUID();
      await db.prepare(`INSERT INTO engagements (id,name,client,chain,repository,commit_hash,scope,methodology,summary,start_date,end_date,auditors,status,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id,v.name,v.client,v.chain,v.repository,v.commitHash,v.scope,v.methodology,v.summary,v.startDate,v.endDate,v.auditors,v.status,user.userId,now,now).run();return json({id},201);
    }
    if(path[0]==="reports" && path.length===2 && req.method==="GET"){
      const r=await db.prepare(`SELECT ${reportColumns},snapshot FROM reports WHERE id=?`).bind(path[1]).first();if(!r)throw new ApiError("Report not found.",404);return json({...r,snapshot:JSON.parse(String(r.snapshot))});
    }
    const id=path[0],auditRow=await db.prepare(`SELECT ${engagementColumns} FROM engagements WHERE id=?`).bind(id).first<Engagement>();
    if(!auditRow)throw new ApiError("Engagement not found.",404);
    const audit=readEngagement(auditRow);
    if(path.length===1 && req.method==="GET"){
      const [f,r]=await db.batch([db.prepare(`SELECT ${findingColumns} FROM findings WHERE engagement_id=? ORDER BY number`).bind(id),db.prepare(`SELECT ${reportColumns} FROM reports WHERE engagement_id=? ORDER BY version DESC`).bind(id)]);return json({engagement:audit,findings:f.results.map(readFinding),reports:r.results});
    }
    if(path.length===1 && req.method==="PUT"){
      const raw=await body(req),v=engagementSchema.parse(raw),rev=revisionSchema.parse(raw.revision);
      const r=await db.prepare(`UPDATE engagements SET name=?,client=?,chain=?,repository=?,commit_hash=?,scope=?,methodology=?,summary=?,start_date=?,end_date=?,auditors=?,status=?,revision=revision+1,updated_at=? WHERE id=? AND revision=?`).bind(v.name,v.client,v.chain,v.repository,v.commitHash,v.scope,v.methodology,v.summary,v.startDate,v.endDate,v.auditors,v.status,now,id,rev).run();if(!r.meta.changes)throw new ApiError("Another auditor updated this engagement. Close and reopen the editor to review their changes.",409);return json({saved:true});
    }
    if(path[1]==="content")throw new ApiError("Report sections use the fixed FortHash template. Add findings to populate the report.",405);
    if(path[1]==="findings" && path.length===2 && req.method==="POST"){
      const v=findingSchema.parse(await body(req)),fid=crypto.randomUUID();
      await db.batch([
        db.prepare(`INSERT INTO findings (id,engagement_id,number,title,category,severity,status,location,description,impact,evidence,code_snippets,recommendation,resolution,created_by,author,updated_by,created_at,updated_at) SELECT ?,id,next_finding,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? FROM engagements WHERE id=?`).bind(fid,v.title,v.category,v.severity,v.status,v.location,v.description,v.impact,v.evidence,JSON.stringify(v.codeSnippets),v.recommendation,v.resolution,user.userId,user.displayName,user.displayName,now,now,id),
        db.prepare(`UPDATE engagements SET next_finding=next_finding+1,updated_at=? WHERE id=?`).bind(now,id)
      ]);return json({id:fid},201);
    }
    if(path[1]==="findings" && path.length===3 && req.method==="PUT"){
      const raw=await body(req),v=findingSchema.parse(raw),rev=revisionSchema.parse(raw.revision);
      const r=await db.prepare(`UPDATE findings SET title=?,category=?,severity=?,status=?,location=?,description=?,impact=?,evidence=?,code_snippets=?,recommendation=?,resolution=?,updated_by=?,updated_at=?,revision=revision+1 WHERE id=? AND engagement_id=? AND revision=?`).bind(v.title,v.category,v.severity,v.status,v.location,v.description,v.impact,v.evidence,JSON.stringify(v.codeSnippets),v.recommendation,v.resolution,user.displayName,now,path[2],id,rev).run();if(!r.meta.changes)throw new ApiError("This finding changed since you opened it. Close and reopen the editor to review the latest version.",409);return json({saved:true});
    }
    if(path[1]==="reports" && path.length===2 && req.method==="POST"){
      const raw=await body(req),rid=z.string().uuid().parse(raw.requestId);
      const previous=await db.prepare(`SELECT ${reportColumns},snapshot FROM reports WHERE id=? AND engagement_id=?`).bind(rid,id).first();if(previous)return json({...previous,snapshot:JSON.parse(String(previous.snapshot))});
      if(!audit.scope.trim())throw new ApiError("Add the review scope in Engagement details before generating a report.",422);
      const all=await db.prepare(`SELECT ${findingColumns} FROM findings WHERE engagement_id=? ORDER BY number`).bind(id).all<Record<string,unknown>>();
      const included=all.results.map(readFinding).filter(f=>f.status!=="Draft");included.forEach(f=>findingSchema.parse(f));included.sort((a,b)=>severities.indexOf(a.severity)-severities.indexOf(b.severity)||a.number-b.number);
      const snapshot:ReportSnapshot={templateVersion:standardTemplateVersion,engagement:{...audit,summary:generatedSummary(audit,included),reportContent:standardReportContent(audit,included)},findings:included,capturedAt:now,excludedDrafts:all.results.length-included.length};
      const snapshotJson=JSON.stringify(snapshot);if(new TextEncoder().encode(snapshotJson).byteLength>1500000)throw new ApiError("This report exceeds the supported size. Divide the review into smaller engagements.",422);
      await db.batch([
        db.prepare(`INSERT OR IGNORE INTO reports (id,engagement_id,version,snapshot,finding_count,created_by,author,created_at) SELECT ?,id,next_report,?,?,?,?,? FROM engagements WHERE id=?`).bind(rid,snapshotJson,included.length,user.userId,user.displayName,now,id),
        db.prepare(`UPDATE engagements SET next_report=(SELECT MAX(version)+1 FROM reports WHERE engagement_id=?),updated_at=? WHERE id=?`).bind(id,now,id)
      ]);
      const record=await db.prepare(`SELECT ${reportColumns},snapshot FROM reports WHERE id=? AND engagement_id=?`).bind(rid,id).first();if(!record)throw new ApiError("Unable to save the report. Try again.",503);return json({...record,snapshot:JSON.parse(String(record.snapshot))},201);
    }
    return json({error:"This operation is not available."},405);
  }catch(e){
    if(e instanceof z.ZodError)return json({error:e.issues[0]?.message||"Check the entry.",fields:e.issues.map(i=>i.path.join("."))},422);
    if(e instanceof ApiError)return json({error:e.message},e.status);
    console.error("Audit workspace operation failed",e instanceof Error?e.name:"UnknownError");return json({error:"The workspace is temporarily unavailable. Your unsaved entry is still in the editor; try again."},503);
  }
}
export const GET=handle;export const POST=handle;export const PUT=handle;
