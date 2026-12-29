"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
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

const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function parseNumber(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

function PackageList({
  title,
  members,
  contents,
}: {
  title: string;
  members: string;
  contents: Record<Item, number>;
}) {
  return (
    <section>
      <h3>
        {title} ({members})
      </h3>
      <ul>
        {ITEMS.map((item) => (
          <li key={item}>
            {item}: {contents[item]} {UNIT_BY_ITEM[item]}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function StockPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [stock, setStock] = useState<Record<Item, number>>(() =>
    desk.getStock(),
  );
  const [lowStockItems, setLowStockItems] = useState<Item[]>(() =>
    desk.getLowStockItems(),
  );
  const [item, setItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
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
    setLowStockItems(loaded.getLowStockItems());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = desk.addStock(item, parseNumber(quantity));
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const data = desk.getData();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable; the stock add still works this session.
    }

    setStock(desk.getStock());
    setLowStockItems(desk.getLowStockItems());
    setError("");
    setQuantity("");
  }

  return (
    <main>
      <h1>Stock</h1>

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

      {lowStockItems.length > 0 && (
        <section role="alert">
          <h2>Running low</h2>
          <p>Running low: {lowStockItems.join(", ")}.</p>
        </section>
      )}

      <section>
        <h2>Add stock</h2>
        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="item">Item</label>
            <br />
            <select
              id="item"
              value={item}
              onChange={(event) => setItem(event.target.value as Item)}
            >
              {ITEMS.map((stockItem) => (
                <option key={stockItem} value={stockItem}>
                  {stockItem}
                </option>
              ))}
            </select>
          </p>
          <p>
            <label htmlFor="quantity">Quantity</label>
            <br />
            <input
              id="quantity"
              type="number"
              step="any"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </p>
          <button type="submit">Add stock</button>
        </form>
        {error && <p role="alert">{error}</p>}
      </section>

      <section>
        <h2>Ration packages</h2>
        <PackageList
          title="Small"
          members="family size 1 to 4 members"
          contents={SMALL_PACKAGE}
        />
        <PackageList
          title="Large"
          members="family size 5 or more members"
          contents={LARGE_PACKAGE}
        />
      </section>
    </main>
  );
}
