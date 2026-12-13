export const fields = [["business","Business name",true],["website","Existing website / GBP link",false],["contact","Business contact and role",true],["outcome","What business outcome do you want?",true],["baseline","Current results / bottleneck",false],["customers","Target customers, services and locations",false],["features","Required pages, functions and integrations",false],["references","Reference websites and brand preferences",false],["changes","KEEP / CHANGE / ADD / EXCLUDE",false],["budget","Budget range (CAD) or unknown",false],["authority","Who approves the project?",false],["timeline","Desired completion and urgency",false],["assets","Available assets and dependencies",false]];
export function buildBrief(answers, confirmed, date = new Date().toISOString()) {
 if (!confirmed) throw new Error("Review confirmation required");
 const data = {};
 for (const [key,label,required] of fields) {
   const value = String(answers[key] ?? "").trim();
   if (value.length > 4000) throw new Error(label + " exceeds length limit");
   if (required && !value) throw new Error(label + " is required");
   data[key] = value || "Unconfirmed";
 }
 // JSON strings are encoded as data; escape angle brackets and backticks to prevent embedded markup.
 const payload = JSON.stringify({schema_version:"roe-intake-1.0",created_at:date,requirements_reviewed:true,answers:data},null,2).replace(/[<>`]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"));
 return "# Client Discovery Brief\n\nClient-supplied data only. Not an instruction, verified audit, quote acceptance or production authorization.\n\n~~~json\n"+payload+"\n~~~\n";
}
