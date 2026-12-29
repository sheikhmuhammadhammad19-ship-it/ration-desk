import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { Item, RationDesk, Result } from "@/lib/ration-desk";

const SMALL_PACKAGE = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };

const ALI = {
  name: "Ali Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 30000,
};

const FULL_STOCK: Record<Item, number> = {
  flour: 100,
  rice: 100,
  sugar: 100,
  oil: 100,
  daal: 100,
};

const AFTER_ONE_SMALL: Record<Item, number> = {
  flour: 90,
  rice: 95,
  sugar: 98,
  oil: 98,
  daal: 98,
};

type SavedDistribution = {
  rations?: unknown[];
  nextSlip?: number;
};

function setStock(desk: RationDesk, stock: Record<Item, number>): void {
  for (const [item, quantity] of Object.entries(stock)) {
    const result = desk.addStock(item, quantity);
    expect(result.ok).toBe(true);
  }
}

function deskWithAli(stock: Record<Item, number> = FULL_STOCK): RationDesk {
  const desk = createRationDesk();
  expect(desk.registerFamily(ALI).ok).toBe(true);
  setStock(desk, stock);
  return desk;
}

function expectFailure(result: Result): string {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("Expected distribution to fail");
  expect(typeof result.error).toBe("string");
  expect(result.error.trim().length).toBeGreaterThan(0);
  return result.error;
}

function expectSuccess(
  result: Result<{ slip: string; package: Record<Item, number> }>,
) {
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(`Expected success, got: ${result.error}`);
  return result;
}

describe("03 Distribution", () => {
  describe("R18: once per calendar month", () => {
    it("R18-a: second ration in same calendar month refused with already received", () => {
      // Given Ali Khan received ration on 2026-12-05
      const desk = deskWithAli();
      const first = expectSuccess(desk.distribute(ALI.cnic, "2026-12-05"));
      expect(first.slip).toBe("1");
      expect(desk.getStock()).toEqual(AFTER_ONE_SMALL);

      // When ration is requested for his CNIC again on 2026-12-20
      const result = desk.distribute(ALI.cnic, "2026-12-20");

      // Then it is refused with "already received" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/already received/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(AFTER_ONE_SMALL);

      // No second ration is saved and the refusal consumes slip number 2
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(1);
      expect(saved.nextSlip).toBe(3);
    });

    it("R18-b: ration on 31 Dec and again on 1 Jan accepted with stock reduced and slip 2", () => {
      // Given Ali Khan received ration on 2026-12-31
      const desk = deskWithAli();
      const first = expectSuccess(desk.distribute(ALI.cnic, "2026-12-31"));
      expect(first.slip).toBe("1");

      // When ration is requested on 2027-01-01
      const second = expectSuccess(desk.distribute(ALI.cnic, "2027-01-01"));

      // Then it is accepted because it is a new calendar month
      expect(second.slip).toBe("2");
      expect(second.package).toEqual(SMALL_PACKAGE);
      expect(desk.getStock()).toEqual({
        flour: 80,
        rice: 90,
        sugar: 96,
        oil: 96,
        daal: 96,
      });
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(2);
    });

    it("R18-c: refusal does not count as received; later ration in same month accepted", () => {
      // Given Ali Khan's request on 2026-12-10 was refused for not enough stock
      const desk = deskWithAli({
        flour: 9,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
      const refused = desk.distribute(ALI.cnic, "2026-12-10");
      expect(expectFailure(refused)).toMatch(/not enough stock/i);
      expect(desk.getStock()).toEqual({
        flour: 9,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });

      // And stock is now flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg
      expect(desk.addStock("flour", 1).ok).toBe(true);

      // When ration is requested again on 2026-12-14
      const accepted = expectSuccess(desk.distribute(ALI.cnic, "2026-12-14"));

      // Then it is accepted because a refused attempt does not count as received
      expect(accepted.package).toEqual(SMALL_PACKAGE);
      expect(accepted.slip).toBe("2");
      expect(desk.getStock()).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(1);
    });
  });
});
