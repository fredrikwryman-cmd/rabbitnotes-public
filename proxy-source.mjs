import {isIP} from 'node:net';
import {timingSafeEqual} from 'node:crypto';
function single(req,name){const values=[];for(let i=0;i<req.rawHeaders.length;i+=2)if(req.rawHeaders[i].toLowerCase()===name)values.push(req.rawHeaders[i+1]);return values.length===1?values[0]:null}
export function renderClientIp(req){
 const ip=single(req,'cf-connecting-ip');
 return ip&&!ip.includes('%')&&isIP(ip)?ip:null;
}
export function proxySource(req,token){
 if(typeof token!=='string'||! /^[a-f0-9]{64}$/.test(token))return null;
 const supplied=single(req,'x-rn-proxy-token'),ip=single(req,'x-rn-client-ip');
 if(!supplied||! /^[a-f0-9]{64}$/.test(supplied)||!timingSafeEqual(Buffer.from(supplied),Buffer.from(token)))return null;
 if(!ip||ip.includes('%')||!isIP(ip))return null;
 return ip;
}
