import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import ts from 'typescript';
// @ts-expect-error The local audit script is dependency-free ESM without a declaration file.
import {auditSource} from '../scripts/audit-resources.mjs';
const base='5df5211452f7c259e5bec17bc7cac2045b8d59fc';
function baseline(file:string){const r=spawnSync('git',['show',base+':'+file],{encoding:'utf8'});assert.equal(r.status,0);return r.stdout;}
function normalizeCombat(text:string){
 const file=ts.createSourceFile('combat.ts',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 const transformed=ts.transform(file,[context=>root=>{
  const visit=(node:ts.Node):ts.VisitResult<ts.Node>=>{
   if(ts.isGetAccessorDeclaration(node)&&node.name.getText(file)==='message')return context.factory.updateGetAccessorDeclaration(node,node.modifiers,node.name,node.parameters,node.type,context.factory.createBlock([]));
   return ts.visitEachChild(node,visit,context);
  };return ts.visitNode(root,visit) as ts.SourceFile;
 }]);
 const result=ts.createPrinter({removeComments:true}).printFile(transformed.transformed[0]);transformed.dispose();return result;
}
test('original theme preserves all Combat logic except presentation message text',()=>{
 assert.equal(normalizeCombat(fs.readFileSync('src/game/combat.ts','utf8')),normalizeCombat(baseline('src/game/combat.ts')));
 for(const file of ['src/game/first-encounter.ts','src/game/scene.ts','src/game/focus-guard.ts','src/ui/presentation-flow.ts','src/ui/frame-fit.ts','src/ui/input-release-gate.ts']){
  assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),baseline(file).replaceAll('\r\n','\n'),file);
 }
});
test('active source contains no retired names, asset bytes, recorded media or maps',()=>{
 const result=auditSource();assert.equal(result.status,'PASS',JSON.stringify(result.findings));
});
