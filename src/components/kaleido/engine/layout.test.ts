import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { STACKED } from "./layout";

it("stacks scenes at exactly the width the stylesheet stacks the words", () => {
  const css = readFileSync("src/app/kaleido.css", "utf8");
  const queries = [...css.matchAll(/@media (\(max-width: 839\.98px\)[^{]*?) \{/g)].map((m) => m[1]);
  expect(queries.length).toBeGreaterThan(0);
  queries.forEach((query) => expect(query).toBe(STACKED));
});
