import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { queryExpandedSources } from "@/lib/expanded-queries";
import { PersonalAdminLogin } from "@/components/personal-admin-login";
import { ExpandedAdminDashboard } from "@/components/expanded-admin-dashboard";

export const dynamic="force-dynamic";
export default async function ExpandedAdmin(){if(!(await isAdmin()))return <PersonalAdminLogin/>;const [sources,runs,stories]=await Promise.all([queryExpandedSources(),db.$queryRawUnsafe<any[]>(`SELECT "id","status"::text,"trigger","itemsFound","itemsPublished","itemsSkipped","itemsFiltered","itemsMerged","sourcesFailed","startedAt" FROM "IngestionRun" ORDER BY "startedAt" DESC LIMIT 10`),db.$queryRawUnsafe<any[]>(`SELECT n."id",n."titleZh",COUNT(l."id")::int AS "sourceCount",json_agg(json_build_object('id',l."id",'name',s."name",'isPrimary',l."isPrimary") ORDER BY l."isPrimary" DESC) AS "links" FROM "NewsItem" n JOIN "NewsSourceLink" l ON l."newsItemId"=n."id" JOIN "Source" s ON s."id"=l."sourceId" GROUP BY n."id",n."titleZh" HAVING COUNT(l."id")>1 ORDER BY MAX(l."createdAt") DESC LIMIT 20`)]);return <ExpandedAdminDashboard sources={sources.map(s=>({...s,lastFetched:s.lastFetched?.toISOString()||null}))} runs={runs.map(r=>({...r,startedAt:r.startedAt.toISOString()}))} stories={stories}/>;}
