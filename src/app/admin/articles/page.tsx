import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  getCategories,
  getDistricts,
  publishDueScheduledArticles,
  type Article,
} from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticlesManager } from "@/components/admin/ArticlesManager";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  publishDueScheduledArticles();
  const db = getDb();
  const categories = getCategories();
  const districts = getDistricts(false);
  const articles = (
    db
      .prepare(
        `SELECT a.*,
                c.slug AS category_slug, c.name_hi AS category_name_hi, c.name_en AS category_name_en,
                d.slug AS district_slug, d.name_hi AS district_name_hi, d.name_en AS district_name_en
         FROM articles a
         JOIN categories c ON a.category_id = c.id
         LEFT JOIN districts d ON a.district_id = d.id
         ORDER BY datetime(a.updated_at) DESC, a.id DESC`
      )
      .all() as unknown as Article[]
  ).map((r) => ({ ...r }));

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B192C]">
            सभी समाचार प्रबंधन (Articles)
          </h1>
          <p className="text-sm text-slate-600">
            जिला, श्रेणी और स्थिति के अनुसार सभी यूपी समाचारों को फ़िल्टर, संपादित या प्रकाशित करें।
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C8102E] hover:bg-[#a50c25] text-white text-sm font-bold"
        >
          <PlusCircle className="w-4 h-4" />
          <span>नया समाचार लिखें</span>
        </Link>
      </div>

      <ArticlesManager
        initialArticles={articles}
        categories={categories}
        districts={districts}
      />
    </AdminShell>
  );
}
