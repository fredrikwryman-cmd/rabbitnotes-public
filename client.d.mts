export type Sender=(path:string,body:unknown)=>Promise<Response>;
export function createNote(options:{text:string;flag:0|1;pw:string;ttl:string;send:Sender}):Promise<{read:string;revoke:string;expires_at:string}>;
export function revokeNote(fragment:string,send:Sender):Promise<'conditional-confirmed'|'unconfirmed'>;
