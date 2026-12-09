"use server";

import { revalidatePath } from "next/cache";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireUser } from "@/lib/auth-helpers";
import { updateProfile } from "@/lib/services/user.service";
import { profileSchema } from "@/lib/validations/auth.schema";

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  let user;
  try {
    user = await requireUser();
  } catch {
    return actionFail("Please sign in first.");
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail("Please check the form.", parsed.error.flatten().fieldErrors);
  }

  try {
    const updated = await updateProfile(user.id, {
      name: parsed.data.name,
      image: parsed.data.image || undefined,
    });
    if (!updated) {
      return actionFail("Could not find your account.");
    }
  } catch (error) {
    console.error("[profile.actions] update failed:", error);
    return actionFail("Could not save your profile.");
  }

  revalidatePath("/account");
  return actionOk("Profile updated.");
}
