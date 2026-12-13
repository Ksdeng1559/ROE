const keys=["business","website","contact","outcome","baseline","customers","features","references","changes","budget","authority","timeline","assets"];
export function parseBrief(md){
 if(typeof md!=="string"||new TextEncoder().encode(md).length>65536)throw Error("size");
 const matches=[...md.matchAll(/^(?:~~~|```)json\s*\r?\n([\s\S]*?)\r?\n(?:~~~|```)\s*$/gm)];
 if(matches.length!==1)throw Error("one JSON block required");
 const d=JSON.parse(matches[0][1]);if(d.schema_version!=="roe-intake-1.0"||d.requirements_reviewed!==true||!d.answers||typeof d.answers!=="object")throw Error("schema or confirmation");
 if(Object.keys(d.answers).length!==keys.length)throw Error("fields");
 const answers={};for(const k of keys){const v=d.answers[k];if(typeof v!=="string"||v.length>4000||!v.trim())throw Error("field");answers[k]=v.trim();}
 for(const k of ["business","contact","outcome"])if(/^unconfirmed$/i.test(answers[k]))throw Error("required");
 return {answers,requirements_reviewed:true};
}
export async function readBounded(request,limit){const reader=request.body?.getReader();if(!reader)throw Error();let size=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error("size");}chunks.push(value);}}finally{reader.releaseLock();}const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}return new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
