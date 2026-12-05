import type { Metadata } from "next";
import { PrescriptionWorkspace } from "@/components/prescription-workspace";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Prescriptions" };

export default async function PrescriptionsPage() {
  const user = await requireUser();
  const prescriptions = await db.prescription.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Your prescriptions</h1>
      <PrescriptionWorkspace
        prescriptions={prescriptions.map(({ id, createdAt, mimeType, status, reviewerNote }) => ({
          id,
          mimeType,
          status,
          reviewerNote,
          // Formatted on the server so the browser's time zone cannot cause a hydration mismatch.
          uploadedAt: createdAt.toLocaleString("en-IN"),
        }))}
      />
    </>
  );
}
