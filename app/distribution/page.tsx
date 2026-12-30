"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Item,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const UNIT_BY_ITEM: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type Confirmation = {
  slip: string;
  package: Record<Item, number>;
  name: string;
  cnic: string;
};

function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DistributionPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [stock, setStock] = useState<Record<Item, number>>(() =>
    desk.getStock(),
  );
  const [today, setToday] = useState("");
  const [cnic, setCnic] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  useEffect(() => {
    setToday(todayIso());

    let saved: DeskData;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) as DeskData;
    } catch {
      saved = undefined;
    }
    const loaded = createRationDesk(saved);
    setDesk(loaded);
    setStock(loaded.getStock());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const handOutDate = today || todayIso();
    const typedCnic = cnic;
    const family = desk.getFamily(typedCnic);
    const result = desk.distribute(typedCnic, handOutDate);
    setCnic("");
    setStock(desk.getStock());

    const data = desk.getData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable; the attempt still works this session.
    }

    if (!result.ok) {
      setConfirmation(null);
      setError(result.error);
      return;
    }

    setConfirmation({
      slip: result.slip,
      package: result.package,
      name: family?.name ?? "",
      cnic: maskCnic(family?.cnic ?? typedCnic),
    });
    setError("");
  }

  return (
    <main>
      <h1>Distribution</h1>

      <section>
        <h2>Give ration</h2>
        <p>Today&apos;s date: {today}</p>
        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="cnic">CNIC</label>
            <br />
            <input
              id="cnic"
              type="text"
              placeholder="42101-1234567-1"
              value={cnic}
              onChange={(event) => setCnic(event.target.value)}
            />
          </p>
          <button type="submit">Give ration</button>
        </form>

        {error && <p role="alert">{error}</p>}

        {confirmation && (
          <section aria-live="polite">
            <h2>Ration given</h2>
            <p>Slip number: {confirmation.slip}</p>
            <p>Head name: {confirmation.name}</p>
            <p>CNIC: {confirmation.cnic}</p>
            <h3>Package</h3>
            <ul>
              {ITEMS.map((item) => (
                <li key={item}>
                  {item}: {confirmation.package[item]} {UNIT_BY_ITEM[item]}
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>

      <section>
        <h2>Current stock</h2>
        <ul>
          {ITEMS.map((stockItem) => (
            <li key={stockItem}>
              {stockItem}: {stock[stockItem]} {UNIT_BY_ITEM[stockItem]}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
