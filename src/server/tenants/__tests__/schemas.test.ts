import { describe, it, expect } from "vitest";
import {
  tenantCreateSchema,
  tenantUpdateSchema,
} from "@/server/tenants/schemas";

describe("tenantCreateSchema", () => {
  it("requires full_name", () => {
    const r = tenantCreateSchema.safeParse({});
    expect(r.success).toBe(false);
  });

  it("rejects short names", () => {
    const r = tenantCreateSchema.safeParse({ full_name: "A" });
    expect(r.success).toBe(false);
  });

  it("accepts a name-only payload", () => {
    const r = tenantCreateSchema.safeParse({ full_name: "Juan Pérez" });
    expect(r.success).toBe(true);
  });

  it("validates DNI format", () => {
    const bad = tenantCreateSchema.safeParse({
      full_name: "Juan",
      dni: "abc",
    });
    expect(bad.success).toBe(false);

    const good = tenantCreateSchema.safeParse({
      full_name: "Juan",
      dni: "30123456",
    });
    expect(good.success).toBe(true);
  });

  it("validates CUIT format", () => {
    const bad = tenantCreateSchema.safeParse({
      full_name: "Juan",
      cuit: "123",
    });
    expect(bad.success).toBe(false);

    const good = tenantCreateSchema.safeParse({
      full_name: "Juan",
      cuit: "20-30123456-9",
    });
    expect(good.success).toBe(true);
  });

  it("validates email format", () => {
    const bad = tenantCreateSchema.safeParse({
      full_name: "Juan",
      email: "not-an-email",
    });
    expect(bad.success).toBe(false);

    const good = tenantCreateSchema.safeParse({
      full_name: "Juan",
      email: "juan@email.com",
    });
    expect(good.success).toBe(true);
  });

  it("coerces empty strings on optional fields", () => {
    const r = tenantCreateSchema.safeParse({
      full_name: "Juan",
      dni: "",
      cuit: "",
      phone: "",
      email: "",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.dni).toBeUndefined();
      expect(r.data.cuit).toBeUndefined();
      expect(r.data.phone).toBeUndefined();
      expect(r.data.email).toBeUndefined();
    }
  });
});

describe("tenantUpdateSchema", () => {
  it("requires uuid id", () => {
    const r = tenantUpdateSchema.safeParse({ full_name: "Juan" });
    expect(r.success).toBe(false);
  });
});
