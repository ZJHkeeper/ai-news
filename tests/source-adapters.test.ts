import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchExpandedSource, relevanceScore } from "@/lib/source-adapters";
import type { ExpandedSource } from "@/lib/expanded-types";

const base: ExpandedSource = { id:"s1",name:"测试来源",url:"https://example.com/feed",siteUrl:"https://example.com",type:"JSON_API",region:"CHINA",tier:"MAJOR_MEDIA",adapterConfig:null,enabled:true,pollingMinutes:360,lastFetched:null };

afterEach(()=>vi.unstubAllGlobals());
describe("expanded source adapters",()=>{
  it("parses Sina-style public JSON",async()=>{
    vi.stubGlobal("fetch",vi.fn(async()=>new Response(JSON.stringify({result:{data:[{title:"国产大模型发布全新推理能力",url:"https://news.example/a",ctime:1784361600,intro:"人工智能模型更新"}]}}),{status:200})));
    const items=await fetchExpandedSource({...base,adapterConfig:{kind:"sina"}},new Date("2026-07-01T00:00:00Z"));
    expect(items).toHaveLength(1); expect(items[0].title).toContain("国产大模型");
  });
  it("extracts dated links from a public HTML list",async()=>{
    vi.stubGlobal("fetch",vi.fn(async()=>new Response('<li><a href="/ai-policy">生成式人工智能服务备案新规正式发布</a><time>2026-07-18</time></li>',{status:200})));
    const items=await fetchExpandedSource({...base,type:"HTML_LIST",tier:"REGULATOR"},new Date("2026-07-01T00:00:00Z"));
    expect(items[0].url).toBe("https://example.com/ai-policy");
  });
  it("filters lifestyle noise and keeps AI industry news",()=>{
    expect(relevanceScore({title:"大模型芯片融资完成",excerpt:"AI算力企业"},base)).toBeGreaterThanOrEqual(35);
    expect(relevanceScore({title:"今日星座与穿搭",excerpt:"娱乐资讯"},base)).toBe(0);
  });
});
