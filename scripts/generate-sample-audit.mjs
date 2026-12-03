/** Build the public sample with the audit workspace's real PDF renderer.
 * No engagement, finding or report is written to the workspace database.
 */
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {dirname, resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dashboard=resolve(root,'dashboard');
// Fail visibly if a later website palette change has not reached report exports.
const palette=JSON.parse(await readFile(resolve(dashboard,'lib/report-palette.json'),'utf8'));
const webTheme=await readFile(resolve(root,'site/src/theme.css'),'utf8');
for(const [name,value] of Object.entries(palette)) {
  const cssName=name.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
  const webValue=webTheme.match(new RegExp(`--${cssName}:\\s*(#[0-9a-f]{6})\\s*;`,'i'))?.[1];
  if(webValue?.toLowerCase()!==value.toLowerCase()) throw new Error(`Report color ${name} must match --${cssName} in the web theme.`);
}
const require=createRequire(resolve(dashboard,'package.json'));
const {build}=require('esbuild');
const temp=resolve(root,'tmp/pdfs/forthash-sample');
await mkdir(temp,{recursive:true});
const modulePath=resolve(temp,'renderer.mjs');
await build({stdin:{contents:'export {buildReportPdf} from "./lib/report-pdf"; export {standardReportContent,standardTemplateVersion} from "./lib/standard-report";',resolveDir:dashboard,loader:'ts'},outfile:modulePath,bundle:true,platform:'node',format:'esm',target:'node22',logLevel:'silent',plugins:[{name:'public-sample-furniture',setup(bundler){bundler.onLoad({filter:/report-pdf\.ts$/},async args=>({contents:(await readFile(args.path,'utf8')).replaceAll('"FORTHASH / CONFIDENTIAL"','""').replaceAll('"CONFIDENTIAL"','""').replaceAll('"FORTHASH / PROTOCOL SECURITY"','""').replaceAll('"SECURITY ASSESSMENT"','"SAMPLE SECURITY ASSESSMENT"').replaceAll('–','-'),loader:'ts',resolveDir:dirname(args.path)}));}}]});
const {buildReportPdf,standardReportContent,standardTemplateVersion}=await import(pathToFileURL(modulePath));
const timestamp='2026-10-30T12:00:00.000Z';
const engagementId='00000000-0000-4000-8000-000000000001';
const engagement={
  id:engagementId,revision:1,createdBy:'sample-author',createdAt:timestamp,updatedAt:timestamp,
  name:'Sample Vault\nSample audit report',client:'Fictional protocol - demonstration only',
  chain:'Ethereum / Solidity - illustrative',repository:'https://example.invalid/forthash/sample-vault',
  commitHash:'SAMPLE-COMMIT-001 (fictional, not a Git hash)',
  startDate:'2026-10-19',endDate:'2026-10-23',auditors:'FortHash sample team (fictional engagement)',status:'Remediation',
  scope:'SAMPLE ONLY. src/SampleVault.sol: guardian assignment, pause permissions, ETH withdrawals and events. Supporting tests: test/Guardian.t.sol and test/Withdraw.t.sol. Frontends, deployment, infrastructure, token integrations and dependencies are outside this fictional scope.',
  methodology:'Illustrates manual code review, permission analysis, callback testing and fix verification. All code, paths, dates and statuses are fictional. No audit, test run or retest was performed.',
  summary:'SAMPLE REPORT. This fictional engagement demonstrates how FortHash records scope, findings, evidence and remediation. It contains two illustrative high-severity findings and one low-severity observation. One finding is marked resolved solely to demonstrate the fix-log format. All statuses and dates are sample data; no audit or retest was performed and this document does not assess a live protocol.'
};
const common={engagementId,revision:1,createdBy:'sample-author',author:'Sample auditor (fictional)',updatedBy:'sample-author',createdAt:timestamp,updatedAt:timestamp};
const findings=[
  {...common,id:'00000000-0000-4000-8000-000000000101',number:1,category:'Access control',title:'Guardian updates do not enforce authorization',severity:'High',status:'Open',location:'src/SampleVault.sol:41-43 (illustrative)',
    description:'In this fictional vault, setGuardian accepts a replacement guardian without checking the caller. The guardian can pause vault operations. An unprivileged account can therefore assign that role to an address it controls.',
    impact:'A caller without administrative authority could gain the pause capability and interrupt withdrawals. The illustrated impact is unauthorized operational control; the guardian setter does not itself transfer assets.',
    evidence:'ILLUSTRATIVE REPRODUCTION - NOT EXECUTED\n1. Start with owner and guardian as separate addresses.\n2. From a third address, call setGuardian(thirdAddress).\n3. Read the guardian value and attempt the pause operation.\nExpected: an unauthorized update reverts.\nExample behavior: the setter changes the guardian.',
    codeSnippets:[{id:'sample-guardian',filename:'src/SampleVault.sol - illustrative excerpt',language:'solidity',startLine:41,highlightedLines:[1,2],code:'function setGuardian(address next) external {\n    guardian = next;\n}'}],
    recommendation:'Restrict guardian assignment to the intended administrator. Add tests for both authorized updates and unauthorized callers, including attempts to obtain the pause role through the setter.',
    resolution:'SAMPLE STATUS: Open. The example fix has not been reviewed. A client report would record the patch commit and verification evidence here.'},
  {...common,id:'00000000-0000-4000-8000-000000000102',number:2,category:'Reentrancy',title:'Withdrawal credit is cleared after the external call',severity:'High',status:'Resolved',location:'src/SampleVault.sol:72-78 (illustrative)',
    description:'The fictional withdrawal path sends ETH before clearing the caller\'s recorded credit. Assume the recipient is a contract, the call forwards enough gas, no effective reentrancy guard is present and the vault holds additional ETH. A recipient callback can reach withdraw while the original credit is still available.',
    impact:'Under these stated conditions, a callback could reuse a withdrawal credit and receive more ETH than the recorded entitlement. The severity is illustrative and depends on the complete implementation, reachable paths and available assets.',
    evidence:'ILLUSTRATIVE REPRODUCTION - NOT EXECUTED\n1. Give a callback-capable recipient a positive credit.\n2. Call withdraw from that recipient.\n3. During receipt, call withdraw again once.\nCheck: total ETH received must not exceed its credit.',
    codeSnippets:[{id:'sample-withdrawal',filename:'src/SampleVault.sol - illustrative excerpt',language:'solidity',startLine:72,highlightedLines:[3,5],code:'function withdraw() external {\n    uint256 amount = credits[msg.sender];\n    (bool ok, ) = msg.sender.call{value: amount}("");\n    require(ok, "transfer failed");\n    credits[msg.sender] = 0;\n}'}],
    recommendation:'Update the withdrawal accounting before the external call. Evaluate a reentrancy guard and every entry point that shares this accounting. Exercise callbacks and failed transfers in regression tests.',
    resolution:'SAMPLE STATUS: Resolved, for demonstration only. Example verification would record the patch commit and callback/failed-transfer tests after credit is cleared before sending ETH. No retest was performed.'},
  {...common,id:'00000000-0000-4000-8000-000000000103',number:3,category:'Code quality',title:'Guardian changes have no dedicated event',severity:'Low',status:'Acknowledged',location:'src/SampleVault.sol:41-43 (illustrative)',
    description:'The sample setter assigns a guardian without emitting a role-change event.',
    impact:'Log-based monitoring loses a dedicated record of role changes. This does not itself grant a role or transfer assets.',
    evidence:'ILLUSTRATIVE OBSERVATION - NOT EXECUTED\nThe FH-001 excerpt changes guardian but emits no event.\nA live review would inspect and test the complete path.',
    codeSnippets:[],
    recommendation:'Emit GuardianChanged with the old and new addresses. Test the event payload during an authorized update.',
    resolution:'SAMPLE STATUS: Acknowledged. This illustrates an observation awaiting follow-up; no client response or verified patch exists.'}
];
engagement.reportContent=standardReportContent(engagement,findings);
const report={id:'00000000-0000-4000-8000-000000000200',engagementId,version:1,findingCount:findings.length,author:'FortHash sample document',createdAt:timestamp,snapshot:{templateVersion:standardTemplateVersion,engagement,findings,capturedAt:timestamp,excludedDrafts:0}};
const fontsDir=resolve(dashboard,'public/brand/Fonts');
const bytes=async path=>new Uint8Array(await readFile(path));
const fonts={regular:await bytes(resolve(fontsDir,'DejaVuSans.ttf')),bold:await bytes(resolve(fontsDir,'DejaVuSans-Bold.ttf')),mono:await bytes(resolve(fontsDir,'DejaVuSansMono.ttf')),math:await bytes(resolve(dashboard,'public/fonts/NotoSansMath-Regular.ttf'))};
const logos={bone:await readFile(resolve(dashboard,'public/brand/Logo/Horizontal_Bone.svg'),'utf8'),obsidian:await readFile(resolve(dashboard,'public/brand/Logo/Horizontal_Obsidian.svg'),'utf8')};
await writeFile(resolve(temp,'sample-report-fixture.json'),JSON.stringify(report,null,2));
await writeFile(resolve(temp,'workspace-render.pdf'),await buildReportPdf(report,fonts,logos));
console.log('Rendered the fictional sample using the workspace PDF engine.');
