import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getCategories, getDistricts } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categories = getCategories();
  const districts = getDistricts(false);

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          नया समाचार लिखें (Create New Article)
        </h1>
        <p className="text-sm text-slate-600">
          जिला, श्रेणी और स्रोत चुनें — ड्राफ्ट सहेजें, तुरंत प्रकाशित करें या शेड्यूल करें।
        </p>
      </div>

      <ArticleEditor
        categories={categories}
        districts={districts}
        defaultAuthor={session.displayName}
      />
    </AdminShell>
  );
}
