"use client";

import type { FulfilmentMethod, OrderStatus } from "@prisma/client";
import { useActionState } from "react";
import { updateOrderStatus } from "@/actions/admin";
import { statusLabel } from "@/lib/rules";
import { FormMessage } from "./form-message";

type Target = { orderId: string; fulfilment: FulfilmentMethod };

function StatusButton({ orderId, fulfilment, status }: Target & { status: OrderStatus }) {
  const [state, action, pending] = useActionState(updateOrderStatus.bind(null, orderId, status), {});
  return (
    <form action={action}>
      <button className={status === "CANCELLED" ? "btn-secondary" : "btn"} disabled={pending}>
        Mark {statusLabel(status, fulfilment).toLowerCase()}
      </button>
      <FormMessage state={state} />
    </form>
  );
}

export function OrderActions({ orderId, fulfilment, statuses }: Target & { statuses: OrderStatus[] }) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      {statuses.map((status) => (
        <StatusButton key={status} orderId={orderId} fulfilment={fulfilment} status={status} />
      ))}
    </div>
  );
}
