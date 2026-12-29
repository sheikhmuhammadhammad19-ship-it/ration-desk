import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { FamilyInput, Result } from "@/lib/ration-desk";

function validInput(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return {
    name: "Ali Khan",
    cnic: "42101-1234567-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 30000,
    ...overrides,
  };
}

function expectFailure(result: Result): string {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("Expected registration to fail");
  expect(typeof result.error).toBe("string");
  expect(result.error.trim().length).toBeGreaterThan(0);
  return result.error;
}

function expectSuccess(result: Result<{ status: string }>) {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(`Expected success, got: ${result.error}`);
  return result;
}

describe("01 Families", () => {
  describe("R1: head name", () => {
    it("R1-a: head name is saved", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ name: "Sara Ahmed" }));
      expectSuccess(result);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Sara Ahmed");
    });

    it("R1-b: empty head name refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ name: "" })));
      expect(error).toMatch(/name/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R1-c: spaces-only head name refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ name: "   " })));
      expect(error).toMatch(/name/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R1-d: surrounding spaces trimmed from head name", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ name: "  Ali Khan  " }));
      expectSuccess(result);
      expect(desk.getFamily("42101-1234567-1")?.name).toBe("Ali Khan");
    });
  });

  describe("R2: CNIC format", () => {
    it("R2-a: valid CNIC accepted", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-1234567-1" }));
      expectSuccess(result);
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
    });

    it("R2-b: CNIC first group with 4 digits refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "4210-1234567-1" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("4210-1234567-1")).toBeUndefined();
    });

    it("R2-c: CNIC first group with 6 digits refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "421011-1234567-1" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("421011-1234567-1")).toBeUndefined();
    });

    it("R2-d: CNIC middle group with 6 digits refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-123456-1" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("42101-123456-1")).toBeUndefined();
    });

    it("R2-e: CNIC middle group with 8 digits refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-12345678-1" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("42101-12345678-1")).toBeUndefined();
    });

    it("R2-f: CNIC last digit missing refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-1234567" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("42101-1234567")).toBeUndefined();
    });

    it("R2-g: CNIC last group with 2 digits refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-1234567-12" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("42101-1234567-12")).toBeUndefined();
    });

    it("R2-h: CNIC without dashes refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "4210112345671" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("4210112345671")).toBeUndefined();
    });

    it("R2-i: CNIC with a letter refused", () => {
      const desk = createRationDesk();
      const result = desk.registerFamily(validInput({ cnic: "42101-12345A7-1" }));
      expect(expectFailure(result)).toMatch(/cnic/i);
      expect(desk.getFamily("42101-12345A7-1")).toBeUndefined();
    });
  });

  describe("R3: phone format", () => {
    it("R3-a: valid phone accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ phone: "03001234567" })));
      expect(desk.getFamily("42101-1234567-1")?.phone).toBe("03001234567");
    });

    it("R3-b: phone with 10 digits refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "0300123456" })),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-c: phone with 12 digits refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "030012345678" })),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-d: phone not starting with 03 refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "02001234567" })),
      );
      expect(error).toMatch(/phone/i);
      expect(error).toMatch(/03/);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-e: phone with a letter refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "0300123456A" })),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R3-f: surrounding spaces trimmed from phone", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ phone: " 03001234567 " })));
      expect(desk.getFamily("42101-1234567-1")?.phone).toBe("03001234567");
    });

    it("R3: phone with a dash refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "0300-1234567" })),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R4: area", () => {
    it("R4-a: all five allowed areas accepted", () => {
      for (const area of ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"]) {
        const desk = createRationDesk();
        expectSuccess(desk.registerFamily(validInput({ area })));
        expect(desk.getFamily("42101-1234567-1")?.area).toBe(area);
      }
    });

    it("R4-b: unknown area refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ area: "Gulshan-e-Iqbal" })),
      );
      expect(error).toMatch(/area/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R4-c: lowercase area refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ area: "orangi" })));
      expect(error).toMatch(/area/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R4-d: surrounding spaces trimmed from area", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ area: "  Orangi  " })));
      expect(desk.getFamily("42101-1234567-1")?.area).toBe("Orangi");
    });

    it("R4: blank area refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ area: "" })));
      expect(error).toMatch(/area/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R5: family members", () => {
    it("R5-a: 1 member accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ members: 1 })));
      expect(desk.getFamily("42101-1234567-1")?.members).toBe(1);
    });

    it("R5-b: 0 members refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ members: 0 })));
      expect(error).toMatch(/members?/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-c: 20 members accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ members: 20 })));
      expect(desk.getFamily("42101-1234567-1")?.members).toBe(20);
    });

    it("R5-d: 21 members refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ members: 21 })));
      expect(error).toMatch(/members?/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5-e: 4 members accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ members: 4 })));
      expect(desk.getFamily("42101-1234567-1")?.members).toBe(4);
    });

    it("R5-f: 5 members accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ members: 5 })));
      expect(desk.getFamily("42101-1234567-1")?.members).toBe(5);
    });

    it("R5-g: fractional members refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ members: 2.5 })));
      expect(error).toMatch(/members?/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R5: negative members refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ members: -1 })));
      expect(error).toMatch(/members?/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });

  describe("R6: monthly income", () => {
    it("R6-a: Rs 0 income accepted as eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ income: 0, members: 4 })),
      );
      expect(result.status).toBe("eligible");
    });

    it("R6-b: negative income refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(desk.registerFamily(validInput({ income: -1 })));
      expect(error).toMatch(/income/i);
      expect(error).toMatch(/negative/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-c: Rs 1 income accepted as eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ income: 1, members: 4 })),
      );
      expect(result.status).toBe("eligible");
    });

    it("R6-d: fractional rupees refused", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ income: 30000.5 })),
      );
      expect(error).toMatch(/income/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R6-e: Rs 50,000 income accepted as not eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ income: 50000, members: 4 })),
      );
      expect(result.status).toBe("not_eligible");
    });

    it("R6: very large income accepted as not eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ income: 1_000_000_000, members: 4 })),
      );
      expect(result.status).toBe("not_eligible");
    });
  });

  describe("R7: duplicate CNIC", () => {
    it("R7-a: same CNIC twice refused", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      const before = desk.getFamily("42101-1234567-1");
      const error = expectFailure(
        desk.registerFamily(validInput({ name: "Sara Ahmed", phone: "03111234567" })),
      );
      expect(error).toMatch(/cnic/i);
      expect(error).toMatch(/already|registered|duplicate/i);
      expect(desk.getFamily("42101-1234567-1")).toEqual(before);
    });

    it("R7-b: same CNIC with spaces refused", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      const before = desk.getFamily("42101-1234567-1");
      const error = expectFailure(
        desk.registerFamily(validInput({ cnic: " 42101-1234567-1 " })),
      );
      expect(error).toMatch(/cnic/i);
      expect(desk.getFamily("42101-1234567-1")).toEqual(before);
    });

    it("R7-c: different CNIC accepted", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      expectSuccess(
        desk.registerFamily(validInput({ cnic: "42201-7654321-2", name: "Sara Ahmed" })),
      );
      expect(desk.getFamily("42101-1234567-1")).toBeDefined();
      expect(desk.getFamily("42201-7654321-2")).toBeDefined();
    });

    it("R7: duplicate CNIC after reload refused", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));

      const reloaded = createRationDesk(desk.getData());
      const error = expectFailure(
        reloaded.registerFamily(
          validInput({ name: "Sara Ahmed", phone: "03111234567" }),
        ),
      );

      expect(error).toMatch(/cnic/i);
      expect(error).toMatch(/already|registered|duplicate/i);
      expect(reloaded.getFamily("42101-1234567-1")?.name).toBe("Ali Khan");
    });
  });

  describe("R8: income per person status", () => {
    it("R8-a: Rs 8,000 per person is eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 32000 })),
      );
      expect(result.status).toBe("eligible");
    });

    it("R8-b: Rs 7,999.75 per person is eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 31999 })),
      );
      expect(result.status).toBe("eligible");
    });

    it("R8-c: Rs 8,000.25 per person is review", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 32001 })),
      );
      expect(result.status).toBe("review");
    });

    it("R8-d: Rs 12,000 per person is review", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 48000 })),
      );
      expect(result.status).toBe("review");
    });

    it("R8-e: Rs 11,999.75 per person is review", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 47999 })),
      );
      expect(result.status).toBe("review");
    });

    it("R8-f: Rs 12,000.25 per person is not eligible", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 4, income: 48001 })),
      );
      expect(result.status).toBe("not_eligible");
    });

    it("R8-g: 5 members at Rs 12,000 per person is review", () => {
      const desk = createRationDesk();
      const result = expectSuccess(
        desk.registerFamily(validInput({ members: 5, income: 60000 })),
      );
      expect(result.status).toBe("review");
    });
  });

  describe("R9: masked CNIC", () => {
    it("R9-a: saved CNIC shown masked", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ cnic: "42101-1234567-1" })));
      const family = desk.getFamily("42101-1234567-1");
      expect(family).toBeDefined();
      const shown = maskCnic(family!.cnic);
      expect(shown).toBe("42101-*******-1");
      expect(shown).not.toContain("42101-1234567-1");
    });

    it("R9-b: second CNIC masked with seven asterisks", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ cnic: "42201-7654321-2" })));
      const family = desk.getFamily("42201-7654321-2");
      expect(family).toBeDefined();
      const shown = maskCnic(family!.cnic);
      expect(shown).toBe("42201-*******-2");
      expect(shown).not.toContain("42201-7654321-2");
    });

    it("R9-c: duplicate error shows no full CNIC", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput({ cnic: "42101-1234567-1" })));
      const error = expectFailure(
        desk.registerFamily(validInput({ cnic: "42101-1234567-1" })),
      );
      expect(error).not.toContain("42101-1234567-1");
      expect(error).not.toContain("1234567");
      if (error.includes("42101-")) {
        expect(error).toContain("42101-*******-1");
      }
    });

    it("R9: maskCnic uses exactly seven asterisks", () => {
      expect(maskCnic("99999-0000000-9")).toBe("99999-*******-9");
    });
  });

  describe("R10: failed registrations save nothing", () => {
    it("R10-a: failed phone check saves nothing", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ phone: "0300123456" })),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R10: failed phone check leaves existing family unchanged", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      const before = desk.getFamily("42101-1234567-1");
      const error = expectFailure(
        desk.registerFamily(
          validInput({ cnic: "42201-7654321-2", phone: "0300123456" }),
        ),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42101-1234567-1")).toEqual(before);
      expect(desk.getFamily("42201-7654321-2")).toBeUndefined();
    });

    it("R10: failed area check saves nothing", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ area: "Gulshan-e-Iqbal" })),
      );
      expect(error).toMatch(/area/i);
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R10-b: failed name check leaves existing family unchanged", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      const before = desk.getFamily("42101-1234567-1");
      const error = expectFailure(
        desk.registerFamily(
          validInput({ name: "", cnic: "42201-7654321-2" }),
        ),
      );
      expect(error).toMatch(/name/i);
      expect(desk.getFamily("42101-1234567-1")).toEqual(before);
      expect(desk.getFamily("42201-7654321-2")).toBeUndefined();
    });

    it("R10-c: multiple errors save nothing", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(validInput({ name: "", cnic: "4210-1234567-1" })),
      );
      expect(error.length).toBeGreaterThan(0);
      expect(desk.getFamily("4210-1234567-1")).toBeUndefined();
      expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    });

    it("R10-d: failed attempt does not reserve CNIC", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(
          validInput({ cnic: "42201-7654321-2", phone: "0300123456" }),
        ),
      );
      expect(error).toMatch(/phone/i);
      expect(desk.getFamily("42201-7654321-2")).toBeUndefined();

      expectSuccess(
        desk.registerFamily(validInput({ cnic: "42201-7654321-2" })),
      );
      expect(desk.getFamily("42201-7654321-2")).toBeDefined();
    });

    it("R10: failed area attempt does not reserve CNIC", () => {
      const desk = createRationDesk();
      const error = expectFailure(
        desk.registerFamily(
          validInput({ cnic: "42201-7654321-2", area: "Gulshan-e-Iqbal" }),
        ),
      );
      expect(error).toMatch(/area/i);
      expect(desk.getFamily("42201-7654321-2")).toBeUndefined();

      expectSuccess(
        desk.registerFamily(validInput({ cnic: "42201-7654321-2" })),
      );
      expect(desk.getFamily("42201-7654321-2")).toBeDefined();
    });
  });

  describe("Contract: saved data and isolation", () => {
    it("Contract: saved families reload into a new desk", () => {
      const desk = createRationDesk();
      expectSuccess(desk.registerFamily(validInput()));
      const saved = desk.getData();
      const before = desk.getFamily("42101-1234567-1");

      const reloaded = createRationDesk(saved);

      expect(reloaded.getFamily("42101-1234567-1")).toEqual(before);
    });

    it("Contract: two desks keep separate families", () => {
      const first = createRationDesk();
      const second = createRationDesk();

      expectSuccess(first.registerFamily(validInput()));

      expect(first.getFamily("42101-1234567-1")).toBeDefined();
      expect(second.getFamily("42101-1234567-1")).toBeUndefined();
    });
  });
});
