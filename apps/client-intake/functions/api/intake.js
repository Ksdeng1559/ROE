import {parseBrief,readBounded} from "../../lib/intake.mjs";
const respond=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function enabled(env){return env.INTAKE_ENABLED==="true"&&!!env.INTAKE_DB_URL&&!!env.INTAKE_DB_TOKEN&&!!env.INTAKE_INVITE_HASH;}
export function onRequestGet({env}){return respond({enabled:enabled(env)});}
export async function onRequestPost({request,env}){
 if(!enabled(env))return respond({error:"Submission is disabled"},503);
 if(request.headers.get("Origin")!==new URL(request.url).origin)return respond({error:"Origin rejected"},403);
 const auth=request.headers.get("Authorization")||"";
 if(!auth.startsWith("Bearer ")||auth.length>256)return respond({error:"Invitation required"},401);
 const enc=new TextEncoder();const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(s))),x=>x.toString(16).padStart(2,"0")).join("");
 const hash=await digest(auth.slice(7));const expected=env.INTAKE_INVITE_HASH;let diff=hash.length^expected.length;for(let i=0;i<hash.length;i++)diff|=hash.charCodeAt(i)^(expected.charCodeAt(i)||0);if(diff)return respond({error:"Invitation invalid"},401);
 if(!request.headers.get("Content-Type")?.startsWith("application/json"))return respond({error:"JSON required"},415);
 let body,brief;try{body=JSON.parse(await readBounded(request,400000));if(body.consent!==true)throw Error("Consent required");brief=parseBrief(body.brief);}catch{return respond({error:"Invalid brief, size or consent"},400);}
 const fingerprint=await digest(JSON.stringify(brief.answers));
 try{
 const url=new URL("/rest/v1/rpc/roe_receive_intake",env.INTAKE_DB_URL);
 if(url.protocol!=="https:")throw Error();
 const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",apikey:env.INTAKE_DB_TOKEN,Authorization:"Bearer "+env.INTAKE_DB_TOKEN},body:JSON.stringify({p_fingerprint:fingerprint,p_answers:brief.answers,p_markdown:body.brief,p_reviewed:brief.requirements_reviewed}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error();
 const id=await r.json();if(typeof id!=="string"||! /^[0-9a-f-]{36}$/i.test(id))throw Error();
 return respond({received:true,reference:id},201);
 }catch{return respond({error:"Storage unavailable; receipt not confirmed"},503);}
}
