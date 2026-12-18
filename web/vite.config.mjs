import {defineConfig} from 'vite';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
export default defineConfig({root,publicDir:false,css:{postcss:{plugins:[]}},build:{target:'es2020',sourcemap:false,modulePreload:{polyfill:false},assetsInlineLimit:0,rolldownOptions:{input:{create:resolve(root,'index.html'),read:resolve(root,'n.html'),revoke:resolve(root,'r.html')}}}});
