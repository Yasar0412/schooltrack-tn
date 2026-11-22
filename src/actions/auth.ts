"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createSession, destroySession } from "@/lib/auth";

export async function loginAction(email: string, password: string) {
  try {
    const normalizedEmail = email.trim().toLowerCase();

    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);

    if (!user || !user.active || !user.passwordHash) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    const validPassword = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!validPassword) {
      return {
        success: false,
        message: "Invalid email or password",
      };
    }

    await createSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return {
      success: true,
      name: user.name,
    };
  } catch (error) {
    console.error("Login error:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

export async function logoutAction() {
  await destroySession();

  return { success: true };
}