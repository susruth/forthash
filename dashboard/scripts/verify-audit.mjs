import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir,writeFile } from "node:fs/promises";
const origin="http://127.0.0.1:5173";
const signIn=await fetch(`${origin}/signin-with-chatgpt?return_to=/`,{redirect:"manual"});
const identity={cookie:signIn.headers.getSetCookie().map(s=>s.split(";")[0]).join("; ")};
async function request(path="",method="GET",data,extra={}){
  const response=await fetch(`${origin}/api/audit${path}`,{method,headers:{...identity,...(data?{"content-type":"application/json"}:{}),...extra},body:data?JSON.stringify(data):undefined});
  const text=await response.text();let parsed;try{parsed=JSON.parse(text)}catch{parsed={error:text}}return {status:response.status,data:parsed};
}
assert.equal((await fetch(`${origin}/api/audit`)).status,401,"Anonymous reads must fail");
assert.equal((await fetch(`${origin}/api/audit/reports/${randomUUID()}`)).status,401,"Anonymous reports must fail");
const base={name:"QA integration review",client:"Local test only",chain:"Ethereum",repository:"",commitHash:"qa-commit",scope:"Fictional code used solely to verify the audit workspace.",methodology:"Integration verification.",summary:"Local test report.",startDate:"2026-10-01",endDate:"2026-10-03",auditors:"Local QA",status:"In progress"};
assert.equal((await request("","POST",base,{origin:"https://invalid.example"})).status,403,"Cross-origin writes must fail");
const created=await request("","POST",base);assert.equal(created.status,201);const id=created.data.id;
const finding={title:"A test finding",severity:"High",status:"Open",location:"Vault.sol:42–48",description:"The fictional setter allows an unauthorized call.",impact:"A test account obtains an unintended role.",recommendation:"Require the intended role before changing the guardian.",evidence:"function setGuardian(address next) external {\n    guardian = next;\n}\n\nUnicode verification: ≤ ≥ α β → café.",resolution:""};
finding.codeSnippets=[{id:randomUUID(),filename:"src/Vault.sol",language:"solidity",startLine:42,highlightedLines:[2,3],code:'function setGuardian(address next) external {\n    require(next != address(0), "zero address");\n    guardian = next; // Missing authorization check.\n}'}];
finding.codeSnippets.push({id:randomUUID(),filename:"src/lib.rs",language:"rust",startLine:10,highlightedLines:[2],code:'pub fn verify(value: u64) -> bool {\n    value == 42\n}'});
finding.codeSnippets.push({id:randomUUID(),filename:"src/main.nr",language:"noir",startLine:20,highlightedLines:[2],code:'fn main(secret: Field, expected: pub Field) {\n    assert(secret * secret == expected);\n}'});
assert.equal((await request(`/${id}/findings`,"POST",{...finding,impact:""})).status,422,"Ready findings require an impact");
assert.equal((await request(`/${id}/findings`,"POST",{...finding,codeSnippets:[{...finding.codeSnippets[0],language:"unsupported"}]})).status,422);
assert.equal((await request(`/${id}/findings`,"POST",{...finding,codeSnippets:[{...finding.codeSnippets[0],highlightedLines:[999]}]})).status,422);
assert.equal((await request(`/${id}/findings`,"POST",{...finding,codeSnippets:[{...finding.codeSnippets[0],startLine:0}]})).status,422);
assert.equal((await request(`/${id}/findings`,"POST",{...finding,codeSnippets:[{...finding.codeSnippets[0],code:""}]})).status,422);
const writes=await Promise.all([
 request(`/${id}/findings`,"POST",finding),
 request(`/${id}/findings`,"POST",{...finding,title:"A second finding",severity:"Low"}),
 request(`/${id}/findings`,"POST",{...finding,title:"A draft excluded from reports",status:"Draft",description:"",impact:"",recommendation:"",codeSnippets:undefined}),
]);writes.forEach(r=>assert.equal(r.status,201));
let detail=(await request(`/${id}`)).data;
assert.deepEqual(detail.findings.map(f=>f.number).sort(),[1,2,3],"Concurrent finding numbers must be unique");
const rid=randomUUID(),r1=await request(`/${id}/reports`,"POST",{requestId:rid});assert.equal(r1.status,201);assert.equal(r1.data.findingCount,2);assert.equal(r1.data.snapshot.excludedDrafts,1);assert.equal(r1.data.version,1);
const editable=detail.findings.find(f=>f.title===finding.title);
assert.deepEqual(editable.codeSnippets,finding.codeSnippets,"Code settings must survive a database reload");
assert.deepEqual(detail.findings.find(f=>f.status==="Draft").codeSnippets,[],"Legacy requests must default to no snippets");
assert.equal((await request(`/${id}/findings/${editable.id}`,"PUT",{...editable,recommendation:"Updated recommendation",codeSnippets:[{...editable.codeSnippets[0],highlightedLines:[1],code:"// Changed after the report was generated."}]})).status,200);
assert.equal((await request(`/${id}/findings/${editable.id}`,"PUT",{...editable,recommendation:"Stale overwrite"})).status,409,"Stale edits must not overwrite a newer revision");
const old=(await request(`/reports/${rid}`)).data;
assert.deepEqual(old.snapshot.findings.find(f=>f.id===editable.id).codeSnippets,finding.codeSnippets,"Saved reports must retain code and emphasis from their original snapshot");
assert.equal(old.snapshot.findings.find(f=>f.id===editable.id).recommendation,finding.recommendation,"A report snapshot must remain immutable");
const retry=await request(`/${id}/reports`,"POST",{requestId:rid});assert.equal(retry.data.version,1);assert.deepEqual(retry.data.snapshot,old.snapshot,"Report retry must reuse the original snapshot");
const versions=await Promise.all([request(`/${id}/reports`,"POST",{requestId:randomUUID()}),request(`/${id}/reports`,"POST",{requestId:randomUUID()})]);versions.forEach(r=>assert.equal(r.status,201));assert.deepEqual(versions.map(r=>r.data.version).sort(),[2,3],"Concurrent report versions must be unique");
detail=(await request(`/${id}`)).data;assert.equal(detail.reports.length,3);assert.equal(detail.findings.find(f=>f.id===editable.id).recommendation,"Updated recommendation");
assert.equal((await request(`/reports/${randomUUID()}`)).status,404);
await mkdir(".sites-runtime",{recursive:true});await writeFile(".sites-runtime/qa-report.json",JSON.stringify(old,null,2));
console.log("Passed: authentication, origin checks, finding validation, concurrent numbering, edit conflicts, draft exclusion, immutable reports, idempotent generation, concurrent report versions, and reload persistence.");
