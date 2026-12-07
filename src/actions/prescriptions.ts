"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { DEMO_MESSAGE, isDemo } from "@/lib/demo/mode";
import { requireUser } from "@/lib/session";
import { savePrescriptionFile } from "@/lib/uploads";
import type { FormState } from "./types";

export async function uploadPrescription(_: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  // Returns before the file is read, so nothing uploaded to the preview is kept.
  if (isDemo) return { error: DEMO_MESSAGE };
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose a file to upload." };
  try {
    const saved = await savePrescriptionFile(file);
    await db.prescription.create({ data: { userId: user.id, ...saved } });
  } catch (error) {
    console.error("Prescription upload failed", error);
    const known = error instanceof Error && /^(Choose|File must|Upload a)/.test(error.message);
    return { error: known ? (error as Error).message : "Upload failed. Please try again." };
  }
  revalidatePath("/prescriptions");
  return { success: "Uploaded. A pharmacist will review it." };
}
