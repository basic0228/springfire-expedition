import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {withServer,verifyManifest,readJson,inventory} from './release-lib.mjs';
const base=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),root=path.join(base,'dist'),file=path.join(base,'manifest.json');
const manifest=fs.existsSync(file)?readJson(file):null;if(manifest)verifyManifest(root,manifest);const files=manifest?.files||inventory(root);
const port=Number(process.env.SPRINGFIRE_PORT||62920);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid SPRINGFIRE_PORT');
await withServer(root,async url=>{console.log('작은 장수들: 봄불 원정대: '+url+' (Ctrl+C to stop)');await new Promise(resolve=>process.once('SIGINT',resolve));},files,{port});
