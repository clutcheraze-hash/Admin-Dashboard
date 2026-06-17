"use server";

import { createClient } from "@supabase/supabase-js";

export async function createClientAccount(email, password) {
  try {
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Create user securely via Admin API
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
    });

    if (error) throw error;

    return { success: true, user: data.user };
  } catch (err) {
    console.error("Error creating user:", err);
    return { success: false, error: err.message };
  }
}
