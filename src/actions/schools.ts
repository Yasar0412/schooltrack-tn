"use server";

import { db } from "@/lib/db";
import { schools, visits, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";

export type SchoolStatus =
  | "not_visited"
  | "new"
  | "interested"
  | "follow_up"
  | "not_interested"
  | "converted";

export interface SchoolInput {
  name: string;
  district: string;
  town?: string | null;
  address?: string | null;
  schoolType?: string | null;
  contactPerson?: string | null;
  phone?: string | null;
  altPhone?: string | null;
}

export interface VisitInput {
  date: string;
  person?: string;
  event: string;
  lead: string;
  followUp?: string;
  notes?: string;
}

const normalize = (value: string | null | undefined) =>
  (value ?? "").trim().replace(/\s+/g, " ").toLowerCase();

async function requireAuth() {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session;
}

function statusFromOutcome(outcome: string | null | undefined): SchoolStatus | null {
  const value = normalize(outcome);

  if (!value) return null;
  if (value.includes("not interested")) return "not_interested";
  if (value.includes("converted") || value.includes("closed")) return "converted";
  if (value.includes("interested")) return "interested";
  if (
    value.includes("follow") ||
    value.includes("later") ||
    value.includes("revisit") ||
    value.includes("call back") ||
    value.includes("callback")
  ) {
    return "follow_up";
  }
  if (value === "new") return "new";

  // Unknown visit outcomes do not automatically change the school's status.
  return null;
}

async function findDuplicateSchool(input: SchoolInput) {
  const existingSchools = await db
    .select({
      id: schools.id,
      name: schools.name,
      town: schools.town,
      district: schools.district,
    })
    .from(schools);

  return (
    existingSchools.find(
      (school) =>
        normalize(school.name) === normalize(input.name) &&
        normalize(school.town) === normalize(input.town) &&
        normalize(school.district) === normalize(input.district)
    ) ?? null
  );
}

function duplicateError(duplicate: {
  name: string;
  town: string | null;
  district: string;
}) {
  return new Error(
    `DUPLICATE_SCHOOL: A school named "${duplicate.name}" already exists in ${duplicate.town ?? ""}, ${duplicate.district}.`
  );
}

// GET ALL SCHOOLS
export async function getSchools() {
  await requireAuth();

  try {
    return await db.select().from(schools).orderBy(desc(schools.createdAt));
  } catch (error) {
    console.error("Error fetching schools:", error);
    throw new Error("Failed to fetch schools");
  }
}

// GET SCHOOL BY ID
export async function getSchoolById(id: string) {
  await requireAuth();

  try {
    const result = await db
      .select()
      .from(schools)
      .where(eq(schools.id, id))
      .limit(1);

    return result[0] ?? null;
  } catch (error) {
    console.error("Error fetching school:", error);
    throw new Error("Failed to fetch school");
  }
}

// CREATE SCHOOL
// allowDuplicate should only be true after explicit confirmation in the UI.
export async function createSchool(input: SchoolInput, allowDuplicate = false) {
  await requireAuth();

  try {
    if (!input.name.trim()) throw new Error("School name is required");
    if (!input.district.trim()) throw new Error("District is required");

    const duplicate = await findDuplicateSchool(input);
    if (duplicate && !allowDuplicate) throw duplicateError(duplicate);

    const result = await db
      .insert(schools)
      .values({
        name: input.name.trim().replace(/\s+/g, " "),
        district: input.district.trim().replace(/\s+/g, " "),
        town: input.town?.trim().replace(/\s+/g, " ") || null,
        address: input.address?.trim() || null,
        schoolType: input.schoolType || null,
        contactPerson: input.contactPerson?.trim() || null,
        phone: input.phone?.trim() || null,
        altPhone: input.altPhone?.trim() || null,
        status: "not_visited",
      })
      .returning();

    revalidatePath("/schools");
    revalidatePath("/");

    return result[0];
  } catch (error) {
    console.error("Error creating school:", error);
    if (
      error instanceof Error &&
      error.message.startsWith("DUPLICATE_SCHOOL:")
    ) {
      throw error;
    }
    throw new Error("Failed to create school");
  }
}

// UPDATE SCHOOL DETAILS / STATUS
export async function updateSchool(
  id: string,
  input: Partial<SchoolInput> & { status?: SchoolStatus }
) {
  await requireAuth();

  try {
    const result = await db
      .update(schools)
      .set({
        ...(input.name !== undefined && { name: input.name.trim() }),
        ...(input.district !== undefined && { district: input.district.trim() }),
        ...(input.town !== undefined && { town: input.town?.trim() || null }),
        ...(input.address !== undefined && { address: input.address?.trim() || null }),
        ...(input.schoolType !== undefined && { schoolType: input.schoolType || null }),
        ...(input.contactPerson !== undefined && {
          contactPerson: input.contactPerson?.trim() || null,
        }),
        ...(input.phone !== undefined && { phone: input.phone?.trim() || null }),
        ...(input.altPhone !== undefined && {
          altPhone: input.altPhone?.trim() || null,
        }),
        ...(input.status !== undefined && { status: input.status }),
        updatedAt: new Date(),
      })
      .where(eq(schools.id, id))
      .returning();

    revalidatePath("/schools");
    revalidatePath(`/schools/${id}`);
    revalidatePath("/");

    return result[0] ?? null;
  } catch (error) {
    console.error("Error updating school:", error);
    throw new Error("Failed to update school");
  }
}

// DELETE SCHOOL
export async function deleteSchool(id: string) {
  const session = await requireAuth();

  // Re-check the current role in Neon; do not trust a potentially stale session claim.
  const [currentUser] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, session.id))
    .limit(1);

  if (!currentUser || currentUser.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  try {
    await db.delete(schools).where(eq(schools.id, id));

    revalidatePath("/schools");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error deleting school:", error);
    throw new Error("Failed to delete school");
  }
}

// GET SCHOOLS WITH THEIR VISITS
export async function getSchoolsWithVisits() {
  await requireAuth();

  try {
    const schoolRecords = await db
      .select()
      .from(schools)
      .orderBy(desc(schools.createdAt));

    return await Promise.all(
      schoolRecords.map(async (school) => {
        const visitRecords = await db
          .select()
          .from(visits)
          .where(eq(visits.schoolId, school.id))
          .orderBy(desc(visits.visitedAt));

        return {
          id: school.id,
          name: school.name,
          town: school.town ?? "",
          district: school.district,
          type: school.schoolType ?? "",
          person: school.contactPerson ?? "",
          phone: school.phone ?? "",
          alt: school.altPhone ?? "",
          address: school.address ?? "",
          status: school.status as SchoolStatus,
          visits: visitRecords.map((visit) => ({
            id: visit.id,
            date: visit.visitedAt.toISOString().split("T")[0],
            person: visit.personMet ?? "",
            event: visit.purpose ?? "",
            lead: visit.outcome ?? "New",
            followUp: visit.followUpDate ?? "",
            followUpCompleted: visit.followUpCompleted,
            notes: visit.notes ?? "",
          })),
        };
      })
    );
  } catch (error) {
    console.error("Error fetching schools with visits:", error);
    throw new Error("Failed to fetch schools");
  }
}

// CREATE VISIT AND UPDATE SCHOOL STATUS BASED ON ITS OUTCOME
export async function createVisit(schoolId: string, input: VisitInput) {
  await requireAuth();

  try {
    const result = await db
      .insert(visits)
      .values({
        schoolId,
        visitedAt: new Date(`${input.date}T12:00:00`),
        personMet: input.person?.trim() || null,
        purpose: input.event,
        outcome: input.lead,
        followUpDate: input.followUp || null,
        notes: input.notes?.trim() || null,
      })
      .returning();

    const newStatus = statusFromOutcome(input.lead);
    if (newStatus) {
      await db
        .update(schools)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(schools.id, schoolId));
    }

    revalidatePath("/schools");
    revalidatePath(`/schools/${schoolId}`);
    revalidatePath(`/schools/${schoolId}/visits`);
    revalidatePath("/visits");
    revalidatePath("/");

    return result[0];
  } catch (error) {
    console.error("Error creating visit:", error);
    throw new Error("Failed to create visit");
  }
}

// CREATE SCHOOL WITH FIRST VISIT
// Duplicate override is passed only after user confirms "Add Anyway".
export async function createSchoolWithFirstVisit(
  schoolInput: SchoolInput,
  visitInput: VisitInput,
  allowDuplicate = false
) {
  await requireAuth();

  try {
    const school = await createSchool(schoolInput, allowDuplicate);

    try {
      const visit = await createVisit(school.id, visitInput);

      revalidatePath("/schools");
      revalidatePath("/visits");
      revalidatePath("/");

      return { school, visit };
    } catch (visitError) {
      // Avoid leaving an orphan school if its first visit fails.
      await db.delete(schools).where(eq(schools.id, school.id));
      throw visitError;
    }
  } catch (error) {
    console.error("Error creating school with visit:", error);
    if (
      error instanceof Error &&
      error.message.startsWith("DUPLICATE_SCHOOL:")
    ) {
      throw error;
    }
    throw new Error("Failed to create school and visit");
  }
}

// DELETE A VISIT (ADMIN ONLY)
export async function deleteVisit(visitId: string) {
  const session = await requireAuth();
  const [currentUser] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, session.id))
    .limit(1);

  if (!currentUser || currentUser.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  await db.delete(visits).where(eq(visits.id, visitId));
  revalidatePath("/visits");
  revalidatePath("/follow-ups");
  revalidatePath("/schools");
  revalidatePath("/");
  return { success: true };
}

// DELETE ONLY THE FOLLOW-UP REMINDER (ADMIN ONLY); KEEP THE VISIT.
export async function deleteFollowUp(visitId: string) {
  const session = await requireAuth();
  const [currentUser] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, session.id))
    .limit(1);

  if (!currentUser || currentUser.role !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  await db
    .update(visits)
    .set({ followUpDate: null, followUpCompleted: false, followUpNotes: null })
    .where(eq(visits.id, visitId));

  revalidatePath("/follow-ups");
  revalidatePath("/visits");
  revalidatePath("/schools");
  revalidatePath("/");
  return { success: true };
}

// UPDATE FOLLOW-UP COMPLETION STATUS
export async function updateFollowUpCompletion(
  visitId: string,
  completed: boolean
) {
  await requireAuth();

  try {
    await db
      .update(visits)
      .set({ followUpCompleted: completed })
      .where(eq(visits.id, visitId));

    revalidatePath("/follow-ups");
    revalidatePath("/");
    revalidatePath("/schools");

    return { success: true };
  } catch (error) {
    console.error("Error updating follow-up completion:", error);
    throw new Error("Failed to update follow-up completion");
  }
}
