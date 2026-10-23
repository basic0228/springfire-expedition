import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {withServer,verifyManifest,readJson,inventory} from './release-lib.mjs';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=path.join(base,'dist'),file=path.join(base,'manifest.json');
const manifest=fs.existsSync(file)?readJson(file):null;if(manifest)verifyManifest(root,manifest);const files=manifest?.files||inventory(root);
await withServer(root,async url=>{console.log('철령의 맹세: '+url+' (Ctrl+C to stop)');await new Promise(resolve=>process.once('SIGINT',resolve));},files);
