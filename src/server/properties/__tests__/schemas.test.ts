import { describe, it, expect } from "vitest";
import {
  propertyCreateSchema,
  propertyUpdateSchema,
} from "@/server/properties/schemas";

describe("propertyCreateSchema", () => {
  it("requires an alias", () => {
    const r = propertyCreateSchema.safeParse({});
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0].path).toEqual(["alias"]);
    }
  });

  it("accepts an alias-only payload", () => {
    const r = propertyCreateSchema.safeParse({ alias: "Depto Palermo" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.alias).toBe("Depto Palermo");
  });

  it("coerces empty strings to undefined for optionals", () => {
    const r = propertyCreateSchema.safeParse({
      alias: "Local",
      street: "",
      number: "",
      city: "",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.street).toBeUndefined();
      expect(r.data.number).toBeUndefined();
      expect(r.data.city).toBeUndefined();
    }
  });

  it("trims whitespace", () => {
    const r = propertyCreateSchema.safeParse({ alias: "   Depto   " });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.alias).toBe("Depto");
  });
});

describe("propertyUpdateSchema", () => {
  it("requires a uuid id", () => {
    const r = propertyUpdateSchema.safeParse({ alias: "x" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues.some((i) => i.path[0] === "id")).toBe(true);
    }
  });

  it("accepts a valid update", () => {
    const r = propertyUpdateSchema.safeParse({
      id: "11111111-1111-4111-8111-111111111111",
      alias: "Updated",
    });
    expect(r.success).toBe(true);
  });
});
