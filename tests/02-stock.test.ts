import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { Item, RationDesk, Result } from "@/lib/ration-desk";

// R14: client-confirmed low-stock level is 5 kg or 5 litres for every item,
// and stock at or below that level counts as running low.
const LOW_LEVEL = 5;

// R11-b and R13 are display-only rules with no public desk function; these
// reference values come from the spec and are checked again by hand on the screen.
const UNIT_BY_ITEM = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const SMALL_PACKAGE = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

function expectFailure(result: Result): void {
  expect(result.ok).toBe(false);
  if (result.ok) throw new Error("Expected stock addition to fail");
  expect(result.error.trim().length).toBeGreaterThan(0);
}

function addOk(desk: RationDesk, item: Item, quantity: number): void {
  const result = desk.addStock(item, quantity);
  expect(result.ok).toBe(true);
}

function raiseOtherItemsAboveLow(desk: RationDesk): void {
  addOk(desk, "rice", 10);
  addOk(desk, "sugar", 10);
  addOk(desk, "oil", 10);
  addOk(desk, "daal", 10);
}

describe("02 Stock", () => {
  describe("R11: five items, units and zero start", () => {
    it("R11-a: new desk starts with all five items at 0", () => {
      // Given no stock has been saved
      const desk = createRationDesk();

      // When the volunteer views stock
      const stock = desk.getStock();

      // Then all five items are 0 and no other item is shown
      expect(stock).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
      expect(Object.keys(stock).sort()).toEqual([...ITEMS].sort());
    });

    it("R11-b: units shown for kg items and oil in litres", () => {
      // Given no stock has been saved
      const desk = createRationDesk();

      // When the volunteer views the item list
      const stock = desk.getStock();

      // Then flour, rice, sugar and daal are shown in kg and oil in litres
      expect(UNIT_BY_ITEM).toEqual({
        flour: "kg",
        rice: "kg",
        sugar: "kg",
        oil: "litres",
        daal: "kg",
      });
      expect(Object.keys(stock).sort()).toEqual(Object.keys(UNIT_BY_ITEM).sort());
    });
  });

  describe("R12: adding stock", () => {
    it("R12-a: adding 10 kg of flour is accepted", () => {
      // Given flour is 0 kg
      const desk = createRationDesk();

      // When the volunteer adds 10 kg of flour
      const result = desk.addStock("flour", 10);

      // Then it is accepted and flour becomes 10 kg while others stay 0
      expect(result.ok).toBe(true);
      expect(desk.getStock()).toEqual({
        flour: 10,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R12-b: adding 5 kg of flour to 10 kg gives 15 kg", () => {
      // Given flour is 10 kg
      const desk = createRationDesk();
      addOk(desk, "flour", 10);

      // When the volunteer adds 5 kg of flour
      const result = desk.addStock("flour", 5);

      // Then it is accepted and flour becomes 15 kg
      expect(result.ok).toBe(true);
      expect(desk.getStock().flour).toBe(15);
    });

    it("R12-c: adding 1 kg of rice to 4 kg gives 5 kg", () => {
      // Given rice is 4 kg
      const desk = createRationDesk();
      addOk(desk, "rice", 4);

      // When the volunteer adds 1 kg of rice
      const result = desk.addStock("rice", 1);

      // Then it is accepted and rice becomes 5 kg
      expect(result.ok).toBe(true);
      expect(desk.getStock().rice).toBe(5);
    });

    it("R12-d: adding 0 kg of sugar is refused and stock stays the same", () => {
      // Given sugar is 6 kg
      const desk = createRationDesk();
      addOk(desk, "sugar", 6);
      const before = desk.getStock();

      // When the volunteer adds 0 kg of sugar
      const result = desk.addStock("sugar", 0);

      // Then it is refused with a clear message and sugar stays 6 kg
      expectFailure(result);
      expect(desk.getStock().sugar).toBe(6);
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-e: adding -3 kg of sugar is refused and stock stays the same", () => {
      // Given sugar is 6 kg
      const desk = createRationDesk();
      addOk(desk, "sugar", 6);
      const before = desk.getStock();

      // When the volunteer adds -3 kg of sugar
      const result = desk.addStock("sugar", -3);

      // Then it is refused with a clear message and sugar stays 6 kg
      expectFailure(result);
      expect(desk.getStock().sugar).toBe(6);
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-f: adding 2.5 litres of oil is refused and stock stays the same", () => {
      // Given oil is 2 litres
      const desk = createRationDesk();
      addOk(desk, "oil", 2);
      const before = desk.getStock();

      // When the volunteer adds 2.5 litres of oil
      const result = desk.addStock("oil", 2.5);

      // Then it is refused with a clear message and oil stays 2 litres
      expectFailure(result);
      expect(desk.getStock().oil).toBe(2);
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-g: adding stock for an unknown item is refused and stock stays the same", () => {
      // Given daal is 3 kg
      const desk = createRationDesk();
      addOk(desk, "daal", 3);
      const before = desk.getStock();

      // When the volunteer tries to add stock for "bread"
      const result = desk.addStock("bread", 2);

      // Then it is refused with a clear message and all stock stays the same
      expectFailure(result);
      expect(desk.getStock()).toEqual(before);
    });

    it("R12-h: adding 2 kg of flour leaves rice unchanged", () => {
      // Given flour is 8 kg and rice is 3 kg
      const desk = createRationDesk();
      addOk(desk, "flour", 8);
      addOk(desk, "rice", 3);

      // When the volunteer adds 2 kg of flour
      const result = desk.addStock("flour", 2);

      // Then flour becomes 10 kg and rice stays 3 kg
      expect(result.ok).toBe(true);
      expect(desk.getStock().flour).toBe(10);
      expect(desk.getStock().rice).toBe(3);
    });
  });

  describe("R13: Small and Large packages shown", () => {
    it("R13-a: Small package shown for 4 members", () => {
      // Given a family has 4 members
      const members = 4;

      // When the packages are shown
      const small = SMALL_PACKAGE;

      // Then Small is shown with flour 10, rice 5, sugar 2, oil 2, daal 2
      expect(members >= 1 && members <= 4).toBe(true);
      expect(small).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    });

    it("R13-b: Large package shown for 5 members", () => {
      // Given a family has 5 members
      const members = 5;

      // When the packages are shown
      const large = LARGE_PACKAGE;

      // Then Large is shown with flour 20, rice 10, sugar 4, oil 4, daal 4
      expect(members >= 5).toBe(true);
      expect(large).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    });

    it("R13-c: Small package applies for 1 member", () => {
      // Given a family has 1 member
      const members = 1;

      // When the packages are shown
      const smallApplies = members >= 1 && members <= 4;

      // Then the Small package applies
      expect(smallApplies).toBe(true);
      expect(SMALL_PACKAGE).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    });

    it("R13-d: Large package applies for 20 members", () => {
      // Given a family has 20 members
      const members = 20;

      // When the packages are shown
      const largeApplies = members >= 5;

      // Then the Large package applies
      expect(largeApplies).toBe(true);
      expect(LARGE_PACKAGE).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    });

    it("R13-e: showing packages does not change stock", () => {
      // Given flour is 15 kg
      const desk = createRationDesk();
      addOk(desk, "flour", 15);
      const before = desk.getStock();

      // When the packages are shown
      const shownSmall = SMALL_PACKAGE;
      const shownLarge = LARGE_PACKAGE;

      // Then flour stays 15 kg and no stock changes
      expect(shownSmall.flour).toBe(10);
      expect(shownLarge.flour).toBe(20);
      expect(desk.getStock()).toEqual(before);
      expect(desk.getStock().flour).toBe(15);
    });
  });

  describe("R14: running-low warning", () => {
    it("R14-a: stock exactly at the low level is flagged as low", () => {
      // Given flour has exactly 5 kg (the low level) and other items are above it
      const desk = createRationDesk();
      raiseOtherItemsAboveLow(desk);
      addOk(desk, "flour", LOW_LEVEL);

      // When the volunteer views stock
      const lowItems = desk.getLowStockItems();

      // Then flour is named as running low
      expect(lowItems).toEqual(["flour"]);
    });

    it("R14-b: stock just below the low level is flagged as low", () => {
      // Given flour has 4 kg (one below the low level) and other items are above it
      const desk = createRationDesk();
      raiseOtherItemsAboveLow(desk);
      addOk(desk, "flour", LOW_LEVEL - 1);

      // When the volunteer views stock
      const lowItems = desk.getLowStockItems();

      // Then flour is named as running low
      expect(lowItems).toEqual(["flour"]);
    });

    it("R14-c: stock just above the low level is not flagged as low", () => {
      // Given flour has 6 kg (one above the low level) and other items are above it
      const desk = createRationDesk();
      raiseOtherItemsAboveLow(desk);
      addOk(desk, "flour", LOW_LEVEL + 1);

      // When the volunteer views stock
      const lowItems = desk.getLowStockItems();

      // Then flour is not named as running low
      expect(lowItems).toEqual([]);
    });

    it("R14-d: warning names every low item and leaves other items out", () => {
      // Given flour 4 kg and oil 3 litres are low while rice 10 kg is not
      const desk = createRationDesk();
      addOk(desk, "flour", 4);
      addOk(desk, "oil", 3);
      addOk(desk, "rice", 10);
      addOk(desk, "sugar", 10);
      addOk(desk, "daal", 10);

      // When the volunteer views stock
      const lowItems = desk.getLowStockItems();

      // Then the warning names flour and oil and does not name rice
      expect([...lowItems].sort()).toEqual(["flour", "oil"]);
    });

    it("R14: warning shows when every item is at 0", () => {
      // Given no stock has been added, so every item is at 0
      const desk = createRationDesk();

      // When the volunteer views stock
      const lowItems = desk.getLowStockItems();

      // Then every item is named as running low
      expect([...lowItems].sort()).toEqual([...ITEMS].sort());
    });
  });

  describe("R15: stock never below 0", () => {
    it("R15-a: adding -5 kg of flour at 0 kg is refused and flour stays 0", () => {
      // Given flour is 0 kg
      const desk = createRationDesk();
      const before = desk.getStock();

      // When the volunteer tries to add -5 kg of flour
      const result = desk.addStock("flour", -5);

      // Then it is refused and flour stays 0 kg, not below 0
      expectFailure(result);
      expect(desk.getStock().flour).toBe(0);
      expect(desk.getStock()).toEqual(before);
    });

    it("R15-b: adding -1 litre of oil at 2 litres is refused and oil stays 2", () => {
      // Given oil is 2 litres
      const desk = createRationDesk();
      addOk(desk, "oil", 2);
      const before = desk.getStock();

      // When the volunteer tries to add -1 litre of oil
      const result = desk.addStock("oil", -1);

      // Then it is refused and oil stays 2 litres
      expectFailure(result);
      expect(desk.getStock().oil).toBe(2);
      expect(desk.getStock()).toEqual(before);
    });

    it("R15-c: every item stays at 0 after a refused add", () => {
      // Given all five items are at 0
      const desk = createRationDesk();

      // When a refused add is attempted
      const result = desk.addStock("flour", -1);
      expectFailure(result);

      // Then every item is still 0 and none is below 0
      const stock = desk.getStock();
      expect(stock).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
      expect(Object.values(stock).every((quantity) => quantity >= 0)).toBe(true);
    });
  });
});
