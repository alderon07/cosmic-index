import { expect, it } from "bun:test";
import { isCardActivation } from "../card-key";

it.each(["Enter", " "])("only activates a card when the card itself receives %s", key => {
  const card = new EventTarget();
  expect(isCardActivation({ key, target: card, currentTarget: card })).toBeTrue();
  expect(isCardActivation({ key, target: new EventTarget(), currentTarget: card })).toBeFalse();
  expect(isCardActivation({ key: "Tab", target: card, currentTarget: card })).toBeFalse();
});
