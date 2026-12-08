import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDistrictsWithCounts } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { DistrictsManager } from "@/components/admin/DistrictsManager";

export const dynamic = "force-dynamic";

export default async function AdminDistrictsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const districts = getDistrictsWithCounts(false);

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          उत्तर प्रदेश 75 जिले प्रबंधन (District Categories)
        </h1>
        <p className="text-sm text-slate-600">
          सभी 75 यूपी जिलों की स्थिति, विवरण और लाइव जिला न्यूज़ पेजों का प्रबंधन करें।
        </p>
      </div>

      <DistrictsManager initialDistricts={districts} />
    </AdminShell>
  );
}
