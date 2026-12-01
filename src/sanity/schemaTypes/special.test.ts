import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { specialSchemaFieldNames, specialType } from "./special.ts";

describe("special Sanity schema", () => {
  it("is a document named special with the CMS fields", () => {
    assert.equal(specialType.name, "special");
    assert.equal(specialType.type, "document");
    const names = specialSchemaFieldNames();
    for (const field of [
      "venue",
      "event",
      "title",
      "offer",
      "startsAt",
      "endsAt",
      "image",
      "bookingUrl",
      "whatsappNumber",
    ]) {
      assert.ok(names.includes(field), `missing field ${field}`);
    }
    const image = specialType.fields.find((field) => field.name === "image") as {
      type?: string;
      fields?: { name: string }[];
    };
    assert.equal(image?.type, "image");
    assert.equal(image?.fields?.find((field) => field.name === "alt")?.name, "alt");
  });
});
