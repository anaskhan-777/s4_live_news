import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const settings = getSiteSettings();

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          होमपेज एवं साइट सेटिंग्स (Site &amp; Homepage Settings)
        </h1>
        <p className="text-sm text-slate-600">
          लोगो, होमपेज अनुभाग, आधिकारिक सोशल मीडिया लिंक, संपर्क विवरण और Google Analytics कॉन्फ़िगर करें।
        </p>
      </div>

      <SettingsManager initialSettings={settings} />
    </AdminShell>
  );
}
