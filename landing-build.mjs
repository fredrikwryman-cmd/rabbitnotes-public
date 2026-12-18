import {cpSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
cpSync(fileURLToPath(new URL('./web/landing',import.meta.url)),fileURLToPath(new URL('./web/dist/landing',import.meta.url)),{recursive:true,errorOnExist:true,force:false});
