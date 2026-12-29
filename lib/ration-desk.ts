/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const CNIC_FORMAT = /^\d{5}-\d{7}-\d{1}$/;
const PHONE_FORMAT = /^03\d{9}$/;
const LOW_STOCK_LEVEL = 5;

type Package = Record<Item, number>;

type Ration = {
  cnic: string;
  date: string;
  slip: string;
  package: Package;
};

type DeskState = {
  families: Family[];
  stock: Record<Item, number>;
  rations: Ration[];
  nextSlip: number;
};

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function isItem(value: unknown): value is Item {
  return typeof value === "string" && ITEMS.some((item) => item === value);
}

function readSavedStock(saved: DeskData): Record<Item, number> {
  const stock = emptyStock();
  if (!saved || typeof saved !== "object") return stock;
  const rawStock = (saved as { stock?: unknown }).stock;
  if (!rawStock || typeof rawStock !== "object") return stock;

  for (const item of ITEMS) {
    const value = (rawStock as Record<string, unknown>)[item];
    if (
      typeof value === "number" &&
      Number.isFinite(value) &&
      Number.isInteger(value) &&
      value >= 0
    ) {
      stock[item] = value;
    }
  }
  return stock;
}

function trimText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isFamily(value: unknown): value is Family {
  if (!value || typeof value !== "object") return false;
  const family = value as Record<string, unknown>;
  return (
    typeof family.name === "string" &&
    typeof family.cnic === "string" &&
    typeof family.phone === "string" &&
    typeof family.area === "string" &&
    typeof family.members === "number" &&
    typeof family.income === "number" &&
    (family.status === "eligible" ||
      family.status === "review" ||
      family.status === "not_eligible")
  );
}

function readSavedFamilies(saved: DeskData): Family[] {
  if (!saved || typeof saved !== "object") return [];
  const families = (saved as { families?: unknown }).families;
  if (!Array.isArray(families)) return [];
  return families.filter(isFamily).map((family) => ({ ...family }));
}

function isRation(value: unknown): value is Ration {
  if (!value || typeof value !== "object") return false;
  const ration = value as Record<string, unknown>;
  if (
    typeof ration.cnic !== "string" ||
    ration.cnic.trim().length === 0 ||
    typeof ration.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(ration.date) ||
    typeof ration.slip !== "string" ||
    !/^[1-9]\d*$/.test(ration.slip)
  ) {
    return false;
  }
  const pkg = ration.package;
  if (!pkg || typeof pkg !== "object") return false;
  return ITEMS.every((item) => {
    const quantity = (pkg as Record<string, unknown>)[item];
    return (
      typeof quantity === "number" &&
      Number.isInteger(quantity) &&
      quantity > 0
    );
  });
}

function readSavedRations(saved: DeskData): Ration[] {
  if (!saved || typeof saved !== "object") return [];
  const rations = (saved as { rations?: unknown }).rations;
  if (!Array.isArray(rations)) return [];
  return rations.filter(isRation).map((ration) => ({
    cnic: ration.cnic,
    date: ration.date,
    slip: ration.slip,
    package: { ...ration.package },
  }));
}

function readSavedNextSlip(saved: DeskData, rations: Ration[]): number {
  const highestSavedSlip = rations.reduce((highest, ration) => {
    const slipNumber = Number(ration.slip);
    return Number.isSafeInteger(slipNumber) && slipNumber > highest
      ? slipNumber
      : highest;
  }, 0);

  let savedNext = 0;
  if (saved && typeof saved === "object") {
    const value = (saved as { nextSlip?: unknown }).nextSlip;
    if (typeof value === "number" && Number.isSafeInteger(value) && value >= 1) {
      savedNext = value;
    }
  }
  return Math.max(savedNext, highestSavedSlip + 1);
}

function statusFor(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

const SMALL_PACKAGE: Package = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Package = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function packageFor(members: number): Package {
  return { ...(members >= 5 ? LARGE_PACKAGE : SMALL_PACKAGE) };
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const trimmed = trimText(cnic);
  return `${trimmed.slice(0, 5)}-*******-${trimmed.slice(-1)}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const rations = readSavedRations(saved);
  const state: DeskState = {
    families: readSavedFamilies(saved),
    stock: readSavedStock(saved),
    rations,
    nextSlip: readSavedNextSlip(saved, rations),
  };

  function getFamily(cnic: string): Family | undefined {
    const wanted = trimText(cnic);
    return state.families.find((family) => family.cnic === wanted);
  }

  function consumeSlipNumber(): string {
    const slip = String(state.nextSlip);
    state.nextSlip += 1;
    return slip;
  }

  function hasReceivedInMonth(cnic: string, date: string): boolean {
    const month = date.slice(0, 7);
    return state.rations.some(
      (ration) => ration.cnic === cnic && ration.date.slice(0, 7) === month,
    );
  }

  function hasEnoughStock(pkg: Package): boolean {
    return ITEMS.every((item) => state.stock[item] >= pkg[item]);
  }

  function reduceStock(pkg: Package): void {
    for (const item of ITEMS) {
      state.stock[item] = Math.max(0, state.stock[item] - pkg[item]);
    }
  }

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const name = trimText(input?.name);
      if (!name) {
        return { ok: false, error: "Head name is required." };
      }

      const cnic = trimText(input?.cnic);
      if (!CNIC_FORMAT.test(cnic)) {
        return {
          ok: false,
          error: "CNIC must be 5 digits, dash, 7 digits, dash, 1 digit.",
        };
      }
      if (state.families.some((family) => family.cnic === cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }

      const phone = trimText(input?.phone);
      if (!PHONE_FORMAT.test(phone)) {
        return {
          ok: false,
          error: "Phone must be 11 digits and start with 03.",
        };
      }

      const area = trimText(input?.area);
      if (!AREAS.some((allowed) => allowed === area)) {
        return {
          ok: false,
          error: "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.",
        };
      }

      const members = input?.members;
      if (
        typeof members !== "number" ||
        !Number.isInteger(members) ||
        members < 1 ||
        members > 20
      ) {
        return {
          ok: false,
          error: "Family members must be a whole number from 1 to 20.",
        };
      }

      const income = input?.income;
      if (typeof income !== "number" || !Number.isFinite(income)) {
        return {
          ok: false,
          error: "Income must be a whole number of rupees.",
        };
      }
      if (income < 0) {
        return { ok: false, error: "Income cannot be negative." };
      }
      if (!Number.isInteger(income)) {
        return {
          ok: false,
          error: "Income must be a whole number of rupees.",
        };
      }

      const family: Family = {
        name,
        cnic,
        phone,
        area,
        members,
        income,
        status: statusFor(income, members),
      };
      state.families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily,

    addStock(item: string, quantity: number): Result {
      const name = trimText(item);
      if (!isItem(name)) {
        return {
          ok: false,
          error: "Unknown item. Choose one of: flour, rice, sugar, oil, daal.",
        };
      }
      if (typeof quantity !== "number" || !Number.isFinite(quantity)) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      if (!Number.isInteger(quantity)) {
        return { ok: false, error: "Quantity must be a whole number." };
      }
      if (quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }

      state.stock[name] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] <= LOW_STOCK_LEVEL);
    },

    distribute(
      cnic: string,
      date: string,
    ): Result<{ slip: string; package: Record<Item, number> }> {
      const slip = consumeSlipNumber();
      const family = getFamily(cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status !== "eligible") {
        return { ok: false, error: "This family is not eligible." };
      }
      if (hasReceivedInMonth(family.cnic, date)) {
        return {
          ok: false,
          error: "This family has already received this month's ration.",
        };
      }

      const rationPackage = packageFor(family.members);
      if (!hasEnoughStock(rationPackage)) {
        return { ok: false, error: "There is not enough stock for this package." };
      }

      state.rations.push({
        cnic: family.cnic,
        date,
        slip,
        package: { ...rationPackage },
      });
      reduceStock(rationPackage);
      return { ok: true, slip, package: { ...rationPackage } };
    },

    getMonthlyReport(): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return {
        families: state.families.map((family) => ({ ...family })),
        stock: { ...state.stock },
        rations: state.rations.map((ration) => ({
          cnic: ration.cnic,
          date: ration.date,
          slip: ration.slip,
          package: { ...ration.package },
        })),
        nextSlip: state.nextSlip,
      };
    },
  };
}
