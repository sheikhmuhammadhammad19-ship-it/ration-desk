import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { Item, RationDesk, Result } from "@/lib/ration-desk";

const SMALL_PACKAGE = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

const ALI = {
  name: "Ali Khan",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 30000,
};

const SARA = {
  name: "Sara Ahmed",
  cnic: "42201-7654321-2",
  phone: "03111234567",
  area: "Korangi",
  members: 4,
  income: 40000,
};

const BILAL = {
  name: "Bilal Noor",
  cnic: "42301-1111111-3",
  phone: "03211234567",
  area: "Malir",
  members: 4,
  income: 50000,
};

const SARA_LARGE = {
  ...SARA,
  members: 5,
  income: 40000,
};

const NADIA = {
  name: "Nadia Hussain",
  cnic: "42401-2222222-4",
  phone: "03331234567",
  area: "Lyari",
  members: 3,
  income: 20000,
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

type SavedRation = {
  cnic: string;
  date: string;
  slip: string;
  package: Record<Item, number>;
};

type SavedDistribution = {
  rations?: SavedRation[];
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
  describe("R16: only eligible families get ration", () => {
    it("R16-a: eligible family gets ration", () => {
      // Given Ali Khan is eligible, has not received ration in December 2026 and stock is enough
      const desk = deskWithAli();

      // When ration is given to his CNIC on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then it is accepted and his ration is saved
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("1");
      expect(accepted.package).toEqual(SMALL_PACKAGE);
      expect(desk.getStock()).toEqual(AFTER_ONE_SMALL);
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toEqual([
        {
          cnic: ALI.cnic,
          date: "2026-12-14",
          slip: "1",
          package: SMALL_PACKAGE,
        },
      ]);
    });

    it("R16-b: review family refused with not eligible and nothing changes", () => {
      // Given Sara Ahmed is registered with status review
      const desk = deskWithAli();
      expect(desk.registerFamily(SARA).ok).toBe(true);
      expect(desk.getFamily(SARA.cnic)?.status).toBe("review");

      // When ration is requested for her CNIC on 2026-12-14
      const result = desk.distribute(SARA.cnic, "2026-12-14");

      // Then it is refused with "not eligible" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/not eligible/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(FULL_STOCK);
      expect(desk.getFamily(SARA.cnic)?.status).toBe("review");
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });

    it("R16-c: not-eligible family refused with not eligible and nothing changes", () => {
      // Given Bilal Noor is registered with status not eligible
      const desk = deskWithAli();
      expect(desk.registerFamily(BILAL).ok).toBe(true);
      expect(desk.getFamily(BILAL.cnic)?.status).toBe("not_eligible");

      // When ration is requested for his CNIC on 2026-12-14
      const result = desk.distribute(BILAL.cnic, "2026-12-14");

      // Then it is refused with "not eligible" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/not eligible/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(FULL_STOCK);
      expect(desk.getFamily(BILAL.cnic)?.status).toBe("not_eligible");
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });
  });

  describe("R17: unregistered CNIC refused", () => {
    it("R17-a: unknown CNIC refused with not registered, no full CNIC, nothing changes", () => {
      // Given only Ali Khan is registered
      const desk = deskWithAli();
      const unknownCnic = "42999-9999999-9";

      // When ration is requested with the unregistered CNIC on 2026-12-14
      const result = desk.distribute(unknownCnic, "2026-12-14");

      // Then it is refused with "not registered" and the message shows no full CNIC
      const error = expectFailure(result);
      expect(error).toMatch(/not registered/i);
      expect(error).not.toContain(unknownCnic);
      expect(error).not.toContain("9999999");
      expect(error).not.toContain(ALI.cnic);
      if (error.includes("42999-")) {
        expect(error).toContain("42999-*******-9");
      }
      expect(result).not.toHaveProperty("slip");

      // And nothing changes apart from consuming slip number 1
      expect(desk.getStock()).toEqual(FULL_STOCK);
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      expect(saved.nextSlip).toBe(2);
    });

    it("R17-b: malformed CNIC refused with not registered and nothing changes", () => {
      // Given CNIC "12345" is malformed and not registered at the desk
      const desk = deskWithAli();

      // When ration is requested with it on 2026-12-14
      const result = desk.distribute("12345", "2026-12-14");

      // Then it is refused with "not registered" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/not registered/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(FULL_STOCK);
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });
  });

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

  describe("R19: package for family size and enough stock", () => {
    it("R19-a: 4-member family gets Small package with exact stock, stock becomes 0", () => {
      // Given Ali Khan has 4 members and stock is exactly enough for Small
      const desk = deskWithAli({
        flour: 10,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });

      // When ration is given on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then it is accepted with the Small package and stock becomes 0
      const accepted = expectSuccess(result);
      expect(accepted.package).toEqual(SMALL_PACKAGE);
      expect(desk.getStock()).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R19-b: 5-member family gets Large package with exact stock, stock becomes 0", () => {
      // Given eligible Sara Ahmed has 5 members and stock is exactly enough for Large
      const desk = createRationDesk();
      const registered = desk.registerFamily(SARA_LARGE);
      expect(registered.ok).toBe(true);
      if (registered.ok) expect(registered.status).toBe("eligible");
      setStock(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });

      // When ration is given on 2026-12-14
      const result = desk.distribute(SARA_LARGE.cnic, "2026-12-14");

      // Then it is accepted with the Large package and stock becomes 0
      const accepted = expectSuccess(result);
      expect(accepted.package).toEqual(LARGE_PACKAGE);
      expect(desk.getStock()).toEqual({
        flour: 0,
        rice: 0,
        sugar: 0,
        oil: 0,
        daal: 0,
      });
    });

    it("R19-c: Small package 1 kg short refused with not enough stock, nothing changes", () => {
      // Given Ali Khan has 4 members and flour is 1 kg short for Small
      const desk = deskWithAli({
        flour: 9,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });

      // When ration is requested on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then it is refused with "not enough stock" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/not enough stock/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual({
        flour: 9,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });

    it("R19-d: Large package 1 kg short refused with not enough stock, nothing changes", () => {
      // Given eligible Sara Ahmed has 5 members and daal is 1 kg short for Large
      const desk = createRationDesk();
      const registered = desk.registerFamily(SARA_LARGE);
      expect(registered.ok).toBe(true);
      if (registered.ok) expect(registered.status).toBe("eligible");
      setStock(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 });

      // When ration is requested on 2026-12-14
      const result = desk.distribute(SARA_LARGE.cnic, "2026-12-14");

      // Then it is refused with "not enough stock" and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/not enough stock/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual({
        flour: 20,
        rice: 10,
        sugar: 4,
        oil: 4,
        daal: 3,
      });
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });

    it("R19-e: one short item refused and other enough items stay unchanged", () => {
      // Given Ali Khan has 4 members and sugar is 1 kg short while the others are enough
      const stock = { flour: 10, rice: 5, sugar: 1, oil: 2, daal: 2 };
      const desk = deskWithAli(stock);

      // When ration is requested on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then it is refused with "not enough stock" and no partial package is given
      const error = expectFailure(result);
      expect(error).toMatch(/not enough stock/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(stock);
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(0);
      // The refused attempt consumes slip number 1
      expect(saved.nextSlip).toBe(2);
    });

    it("R19-f: multiple failures refused with either applicable reason, nothing changes", () => {
      // Given Ali Khan already received ration in December 2026
      // and the remaining stock is short for Small
      const desk = deskWithAli({
        flour: 19,
        rice: 10,
        sugar: 4,
        oil: 4,
        daal: 4,
      });
      const first = expectSuccess(desk.distribute(ALI.cnic, "2026-12-05"));
      expect(first.slip).toBe("1");
      const lowStock = { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 };
      expect(desk.getStock()).toEqual(lowStock);

      // When ration is requested on 2026-12-20
      const result = desk.distribute(ALI.cnic, "2026-12-20");

      // Then it is refused with one of the applicable reasons and nothing changes
      const error = expectFailure(result);
      expect(error).toMatch(/already received|not enough stock/i);
      expect(result).not.toHaveProperty("slip");
      expect(desk.getStock()).toEqual(lowStock);
      const saved = desk.getData() as SavedDistribution;
      expect(saved.rations).toHaveLength(1);
      // The refused attempt consumes slip number 2
      expect(saved.nextSlip).toBe(3);
    });
  });

  describe("R20: giving ration reduces stock", () => {
    it("R20-a: 4-member ration reduces stock by Small amounts", () => {
      // Given Ali Khan has 4 members and stock is flour 50, rice 30, sugar 10, oil 10, daal 10
      const desk = deskWithAli({
        flour: 50,
        rice: 30,
        sugar: 10,
        oil: 10,
        daal: 10,
      });

      // When ration is given on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then stock goes down by the Small amounts
      const accepted = expectSuccess(result);
      expect(accepted.package).toEqual(SMALL_PACKAGE);
      expect(desk.getStock()).toEqual({
        flour: 40,
        rice: 25,
        sugar: 8,
        oil: 8,
        daal: 8,
      });
    });

    it("R20-b: 5-member ration reduces stock by Large amounts", () => {
      // Given Sara Ahmed has 5 members and stock is flour 50, rice 30, sugar 10, oil 10, daal 10
      const desk = createRationDesk();
      expect(desk.registerFamily(SARA_LARGE).ok).toBe(true);
      setStock(desk, { flour: 50, rice: 30, sugar: 10, oil: 10, daal: 10 });

      // When ration is given on 2026-12-14
      const result = desk.distribute(SARA_LARGE.cnic, "2026-12-14");

      // Then stock goes down by the Large amounts
      const accepted = expectSuccess(result);
      expect(accepted.package).toEqual(LARGE_PACKAGE);
      expect(desk.getStock()).toEqual({
        flour: 30,
        rice: 20,
        sugar: 6,
        oil: 6,
        daal: 6,
      });
    });

    it("R20-c: ration can reduce stock to 0 and never below 0", () => {
      // Given Ali Khan has 4 members and stock is flour 10, rice 6, sugar 3, oil 2, daal 4
      const desk = deskWithAli({
        flour: 10,
        rice: 6,
        sugar: 3,
        oil: 2,
        daal: 4,
      });

      // When ration is given on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then each item goes down by the Small amount and none is below 0
      expectSuccess(result);
      expect(desk.getStock()).toEqual({
        flour: 0,
        rice: 1,
        sugar: 1,
        oil: 0,
        daal: 2,
      });
      expect(Object.values(desk.getStock()).every((quantity) => quantity >= 0)).toBe(
        true,
      );
    });
  });

  describe("R21: slip numbers", () => {
    it("R21-a: first successful ration gets slip 1", () => {
      // Given no ration attempt has been made
      const desk = deskWithAli();

      // When the first successful ration is given on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then its slip number is 1
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("1");
    });

    it("R21-b: second successful ration gets slip 2", () => {
      // Given Ali Khan received ration with slip number 1
      const desk = deskWithAli();
      expect(desk.registerFamily(SARA_LARGE).ok).toBe(true);
      const first = expectSuccess(desk.distribute(ALI.cnic, "2026-12-14"));
      expect(first.slip).toBe("1");

      // When Sara Ahmed receives ration on 2026-12-14
      const second = desk.distribute(SARA_LARGE.cnic, "2026-12-14");

      // Then her slip number is 2
      const accepted = expectSuccess(second);
      expect(accepted.slip).toBe("2");
    });

    it("R21-c: refusal consumes slip 1 and next success gets slip 2", () => {
      // Given Ali Khan's request on 2026-12-14 was refused for not enough stock
      const desk = deskWithAli({
        flour: 9,
        rice: 5,
        sugar: 2,
        oil: 2,
        daal: 2,
      });
      const refused = desk.distribute(ALI.cnic, "2026-12-14");
      expect(expectFailure(refused)).toMatch(/not enough stock/i);

      // And stock is now flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg
      expect(desk.addStock("flour", 1).ok).toBe(true);

      // When Ali Khan receives ration on 2026-12-15
      const result = desk.distribute(ALI.cnic, "2026-12-15");

      // Then his slip number is 2
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("2");
    });

    it("R21-d: slip numbering continues from 31 Dec to 1 Jan without reset", () => {
      // Given the desk's first successful ration was given on 2026-12-31 with slip 1
      const desk = deskWithAli();
      expect(desk.registerFamily(SARA_LARGE).ok).toBe(true);
      const first = expectSuccess(desk.distribute(ALI.cnic, "2026-12-31"));
      expect(first.slip).toBe("1");

      // When Sara Ahmed receives ration on 2027-01-01
      const second = desk.distribute(SARA_LARGE.cnic, "2027-01-01");

      // Then her slip number is 2 because numbering does not reset
      const accepted = expectSuccess(second);
      expect(accepted.slip).toBe("2");
    });

    it("R21-e: two refusals consume 1 and 2 and next success gets slip 3", () => {
      // Given an unregistered CNIC is refused, then review family Sara Ahmed is refused
      const desk = deskWithAli();
      expect(desk.registerFamily(SARA).ok).toBe(true);
      expect(expectFailure(desk.distribute("42999-9999999-9", "2026-12-14"))).toMatch(
        /not registered/i,
      );
      expect(expectFailure(desk.distribute(SARA.cnic, "2026-12-14"))).toMatch(
        /not eligible/i,
      );

      // When the next successful ration is given on 2026-12-14
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then its slip number is 3
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("3");
    });

    it("R21-f: slip numbering continues after saved data is reloaded", () => {
      // Given successful rations were given slip numbers 1 and 2
      const desk = deskWithAli();
      expect(desk.registerFamily(SARA_LARGE).ok).toBe(true);
      expect(desk.registerFamily(NADIA).ok).toBe(true);
      expect(expectSuccess(desk.distribute(ALI.cnic, "2026-12-14")).slip).toBe("1");
      expect(
        expectSuccess(desk.distribute(SARA_LARGE.cnic, "2026-12-14")).slip,
      ).toBe("2");

      // When the desk is closed and opened again with its saved data
      const reloaded = createRationDesk(desk.getData());
      expect(reloaded.getFamily(NADIA.cnic)?.name).toBe(NADIA.name);
      expect(reloaded.getStock()).toEqual(desk.getStock());

      // And the next successful ration is given
      const result = reloaded.distribute(NADIA.cnic, "2026-12-14");

      // Then its slip number is 3
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("3");
    });

    it("R21-g: refusal when next slip is 7 consumes 7 and next success gets slip 8", () => {
      // Given the next slip number is 7
      const desk = deskWithAli();
      for (let attempt = 0; attempt < 6; attempt += 1) {
        expect(
          expectFailure(desk.distribute("42999-9999999-9", "2026-12-14")),
        ).toMatch(/not registered/i);
      }
      expect((desk.getData() as SavedDistribution).nextSlip).toBe(7);

      // When an unknown CNIC is refused
      const refused = desk.distribute("42999-9999999-9", "2026-12-14");
      expect(expectFailure(refused)).toMatch(/not registered/i);
      expect(refused).not.toHaveProperty("slip");

      // And an eligible family then receives ration
      const result = desk.distribute(ALI.cnic, "2026-12-14");

      // Then the refusal consumed 7 and the successful ration gets slip 8
      const accepted = expectSuccess(result);
      expect(accepted.slip).toBe("8");
    });
  });
});
