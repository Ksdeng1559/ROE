import {test} from "node:test";import assert from "node:assert/strict";import {buildBrief} from "./brief.mjs";
const sample={business:"Example Business",contact:"Owner",outcome:"More qualified inquiries"};
test("exports versioned data and unknowns",()=>{const md=buildBrief(sample,true,"2026-12-13T00:00:00Z");assert.match(md,/roe-intake-1.0/);const data=JSON.parse(md.split("~~~json\n")[1].split("\n~~~")[0]);assert.equal(data.answers.budget,"Unconfirmed");assert.equal(data.answers.business,sample.business);});
test("requires confirmation and required fields",()=>{assert.throws(()=>buildBrief(sample,false));assert.throws(()=>buildBrief({},true));});
test("encodes markup and limits length",()=>{const md=buildBrief({...sample,features:"<script>\n~~~\n```"},true);assert.ok(!md.includes("<script>"));assert.throws(()=>buildBrief({...sample,features:"a".repeat(4001)},true));});
