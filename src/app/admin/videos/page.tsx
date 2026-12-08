import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDistricts, type VideoItem } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { VideosManager } from "@/components/admin/VideosManager";

export const dynamic = "force-dynamic";

export default async function AdminVideosPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const db = getDb();
  const districts = getDistricts(false);
  const videos = (
    db
      .prepare(
        `SELECT v.*, d.name_hi AS district_name_hi
         FROM videos v
         LEFT JOIN districts d ON v.district_id = d.id
         ORDER BY datetime(v.published_at) DESC, v.id DESC`
      )
      .all() as unknown as VideoItem[]
  ).map((r) => ({ ...r }));

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          वीडियो न्यूज़ एवं ग्राउंड रिपोर्ट प्रबंधन
        </h1>
        <p className="text-sm text-slate-600">
          यूपी के जिलों या राज्यव्यापी कवरेज के लिए YouTube वीडियो लिंक जोड़ें और नियंत्रित करें।
        </p>
      </div>

      <VideosManager initialVideos={videos} districts={districts} />
    </AdminShell>
  );
}
