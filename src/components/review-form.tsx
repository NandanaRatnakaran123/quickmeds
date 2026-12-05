"use client";

import { startTransition, useActionState } from "react";
import { reviewPrescription } from "@/actions/admin";
import { FormMessage } from "./form-message";

export function ReviewForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(reviewPrescription.bind(null, id), {});
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const { submitter } = event.nativeEvent as SubmitEvent;
        const data = new FormData(event.currentTarget, submitter);
        startTransition(() => action(data));
      }}
      className="mt-3 space-y-2"
    >
      <input name="note" aria-label="Reviewer note" placeholder="Note (required to reject)" className="input" />
      <div className="flex gap-2">
        <button name="decision" value="APPROVED" className="btn" disabled={pending}>Approve</button>
        <button name="decision" value="REJECTED" className="btn-secondary" disabled={pending}>Reject</button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
