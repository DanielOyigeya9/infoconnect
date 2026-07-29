import AdminLayout from "@/components/admin/AdminLayout";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  //--------------------------------------------------
  // Get logged in user
  //--------------------------------------------------

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  //--------------------------------------------------
  // Get profile
  //--------------------------------------------------

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  //--------------------------------------------------
  // Not an admin?
  //--------------------------------------------------

  if (!profile || profile.role !== "admin") {
    redirect("/participant");
  }

  //--------------------------------------------------
  // Allow access
  //--------------------------------------------------

  return (
    <AdminLayout>
      {children}
    </AdminLayout>
  );
}