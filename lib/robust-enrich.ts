import type { Category } from "@prisma/client";
import { enrichNews, type EnrichedNews } from "./llm";

type Input={title:string;excerpt:string;source:string};
function fallbackCategory(text:string):Category{const value=text.toLowerCase();if(/融资|投资|估值|funding|valuation/.test(value))return "FUNDING";if(/芯片|算力|gpu|compute|server/.test(value))return "COMPUTE";if(/开源|github|open.?source/.test(value))return "OPEN_SOURCE";if(/政策|监管|备案|regulat|law/.test(value))return "POLICY";if(/论文|研究|benchmark|research/.test(value))return "RESEARCH";if(/模型|model|llm|推理/.test(value))return "MODEL";return "PRODUCT";}

export async function robustEnrichNews(input:Input):Promise<EnrichedNews>{
  try{return await enrichNews(input);}catch(first){
    try{return await enrichNews({...input,excerpt:`${input.excerpt}\n重要：category 必须且只能返回一个枚举值，禁止使用竖线或数组。`});}
    catch{const text=`${input.title} ${input.excerpt}`;return{titleZh:input.title.slice(0,120),summaryZh:(input.excerpt||input.title).slice(0,500).padEnd(10,"。"),category:fallbackCategory(text),tags:[fallbackCategory(text)],importance:55};}
  }
}
