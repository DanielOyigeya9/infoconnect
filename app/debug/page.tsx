<<<<<<< HEAD
export default function DebugPage() {
  return (
    <pre className="p-6">
      {JSON.stringify(
        {
          supabaseUrl:
            process.env.NEXT_PUBLIC_SUPABASE_URL || "MISSING",

          anonKey:
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
              ? "PRESENT"
              : "MISSING",
        },
        null,
        2
      )}
    </pre>
  );
=======
export default function DebugPage() {
  return (
    <pre className="p-6">
      {JSON.stringify(
        {
          supabaseUrl:
            process.env.NEXT_PUBLIC_SUPABASE_URL || "MISSING",

          anonKey:
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
              ? "PRESENT"
              : "MISSING",
        },
        null,
        2
      )}
    </pre>
  );
>>>>>>> ce14563edbdc0d725e8533aaa4edb02cb2567f67
}