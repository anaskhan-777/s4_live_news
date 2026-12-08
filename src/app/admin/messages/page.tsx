import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { MessagesManager, type ContactMessage } from "@/components/admin/MessagesManager";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const db = getDb();
  const messages = (
    db
      .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100")
      .all() as unknown as ContactMessage[]
  ).map((r) => ({ ...r }));

  return (
    <AdminShell username={session.username} displayName={session.displayName}>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0B192C]">
          पाठक संदेश एवं न्यूज़ टिप्स (Contact Inbox)
        </h1>
        <p className="text-sm text-slate-600">
          संपर्क फ़ॉर्म के माध्यम से प्राप्त पाठकों के संदेश और समाचार सुझाव।
        </p>
      </div>

      <MessagesManager initialMessages={messages} />
    </AdminShell>
  );
}
