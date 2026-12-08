import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDistricts, type BreakingNewsItem } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { BreakingManager } from "@/components/admin/BreakingManager";

export const dynamic = "force-dynamic";

export default async function AdminBreakingPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const db = getDb();
  const districts = getDistricts(false);
  const items = (
    db
      .prepare(
        `SELECT b.*, d.name_hi AS district_name_hi
         FROM breaking_news b
         LEFT JOIN districts d ON b.district_id = d.id
         ORDER BY b.priority DESC, b.id DESC`
      )
      .all() as unknown as BreakingNewsItem[]
  ).map((r) => ({ ...r }));

  const articleOptions = (
    db
      .prepare("SELECT slug, title FROM articles WHERE status = 'published' ORDER BY id DESC LIMIT 40")
      .all() as { slug: string; title: string }[]
  ).map((r) => ({ ...r }));

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          ब्रेकिंग न्यूज़ टिकर प्रबंधन
        </h1>
        <p className="text-sm text-slate-600">
          राज्यव्यापी या किसी विशेष यूपी जिले के लिए ब्रेकिंग न्यूज़ टिकर हेडलाइंस जोड़ें और नियंत्रित करें।
        </p>
      </div>

      <BreakingManager
        initialItems={items}
        articleOptions={articleOptions}
        districts={districts}
      />
    </AdminShell>
  );
}
