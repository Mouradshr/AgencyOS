"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabase } from "./supabase-server";

export async function login(formData: FormData) {
  const supabase = await createServerSupabase();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(
  _prevState: { error: string } | null,
  formData: FormData
): Promise<{ error: string } | never> {
  const supabase = await createServerSupabase();
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!name || !email || !password || !confirmPassword) {
    return { error: "All fields are required" };
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" };
  }

  const { count } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true });

  const role = count === 0 ? "ceo" : "cold_caller";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    const { error: dbError } = await supabase.from("users").insert({
      id: data.user.id,
      name,
      email,
      role,
    });

    if (dbError) {
      return { error: dbError.message };
    }
  }

  revalidatePath("/", "layout");

  if (data.session) {
    redirect("/dashboard");
  }

  redirect("/login?message=Check your email to confirm signup");
}

export async function logout() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
