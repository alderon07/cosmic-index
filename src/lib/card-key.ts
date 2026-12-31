import type { KeyboardEvent } from "react";

export function isCardActivation(event: Pick<KeyboardEvent, "key" | "target" | "currentTarget">) {
  return event.target === event.currentTarget && (event.key === "Enter" || event.key === " ");
}
