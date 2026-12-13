import {test} from "node:test";import assert from "node:assert/strict";import {parseBrief,readBounded} from "./intake.mjs";import {buildBrief} from "../brief.mjs";
const md=buildBrief({business:"Synthetic",contact:"Owner",outcome:"More enquiries"},true);
test("manual brief accepted",()=>assert.equal(parseBrief(md).answers.business,"Synthetic"));
test("AI fence accepted",()=>assert.equal(parseBrief(md.replaceAll("~~~","```")).answers.outcome,"More enquiries"));
test("invalid or unconfirmed rejected",()=>{for(const v of ["bad",md.replace('"requirements_reviewed": true','"requirements_reviewed": false'),md+"\n"+md,"x".repeat(65537)])assert.throws(()=>parseBrief(v));});
test("bounded body rejects excess",async()=>{await assert.rejects(readBounded(new Request("https://example.test",{method:"POST",body:"12345"}),4));});
