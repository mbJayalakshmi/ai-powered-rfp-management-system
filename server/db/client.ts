import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_KEY || "";

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    "Warning: SUPABASE_URL and SUPABASE_KEY not configured. Database operations will fail."
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function initializeDatabase() {
  // Test connection
  const { data, error } = await supabase
    .from("rfps")
    .select("count", { count: "exact" });

  if (error) {
    console.error("Database initialization error:", error.message);
    throw error;
  }

  console.log("Database connection successful");
}
