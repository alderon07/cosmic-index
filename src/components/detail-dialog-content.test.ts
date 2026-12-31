import { expect, it, mock } from "bun:test";
import { restoreCardFocus } from "./detail-dialog-content";

it("returns focus to the original card without moving the catalog", () => {
  const card = { isConnected: true, focus: mock(() => {}) };
  restoreCardFocus(card, true);
  expect(card.focus).toHaveBeenCalledWith({ preventScroll: true });
});

it("leaves focus alone if the card disappeared or focus already moved elsewhere", () => {
  const card = { isConnected: true, focus: mock(() => {}) };
  restoreCardFocus(card, false);
  restoreCardFocus({ ...card, isConnected: false }, true);
  expect(card.focus).not.toHaveBeenCalled();
});
