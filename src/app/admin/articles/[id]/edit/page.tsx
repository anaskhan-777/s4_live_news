import { notFound, redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getArticleById, getCategories, getDistricts } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const article = getArticleById(Number(id));
  if (!article) notFound();

  const categories = getCategories();
  const districts = getDistricts(false);

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          समाचार संपादित करें (Edit Article)
        </h1>
        <p className="text-sm text-slate-600 line-clamp-1">{article.title}</p>
      </div>

      <ArticleEditor
        categories={categories}
        districts={districts}
        article={article}
        defaultAuthor={session.displayName}
      />
    </AdminShell>
  );
}
