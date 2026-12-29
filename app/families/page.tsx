"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type Status,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

function parseNumber(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

function familiesFrom(data: DeskData): Family[] {
  if (!data || typeof data !== "object") return [];
  const families = (data as { families?: unknown }).families;
  return Array.isArray(families) ? (families as Family[]) : [];
}

export default function FamiliesPage() {
  const [desk, setDesk] = useState(() => createRationDesk());
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [members, setMembers] = useState("");
  const [income, setIncome] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    name: string;
    cnic: string;
    status: Status;
  } | null>(null);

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
    setFamilies(familiesFrom(loaded.getData()));
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmation(null);

    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: parseNumber(members),
      income: parseNumber(income),
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const data = desk.getData();
    setFamilies(familiesFrom(data));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable; the registration still works this session.
    }

    const saved = desk.getFamily(cnic);
    if (saved) {
      setConfirmation({
        name: saved.name,
        cnic: maskCnic(saved.cnic),
        status: saved.status,
      });
    }
    setError("");
    setName("");
    setCnic("");
    setPhone("");
    setArea("");
    setMembers("");
    setIncome("");
  }

  return (
    <main>
      <h1>Register a family</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="name">Head name</label>
          <br />
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </p>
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
        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            type="text"
            placeholder="03001234567"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select
            id="area"
            value={area}
            onChange={(event) => setArea(event.target.value)}
          >
            <option value="">Select an area</option>
            {AREAS.map((allowedArea) => (
              <option key={allowedArea} value={allowedArea}>
                {allowedArea}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="members">Family members</label>
          <br />
          <input
            id="members"
            type="number"
            min="1"
            max="20"
            step="1"
            value={members}
            onChange={(event) => setMembers(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="income">Monthly income (Rs)</label>
          <br />
          <input
            id="income"
            type="number"
            min="0"
            step="1"
            value={income}
            onChange={(event) => setIncome(event.target.value)}
          />
        </p>
        <button type="submit">Register family</button>
      </form>

      {error && <p role="alert">{error}</p>}

      {confirmation && (
        <section aria-live="polite">
          <h2>Family registered</h2>
          <p>Head name: {confirmation.name}</p>
          <p>CNIC: {confirmation.cnic}</p>
          <p>Status: {STATUS_LABELS[confirmation.status]}</p>
        </section>
      )}

      <section>
        <h2>Saved families</h2>
        {families.length === 0 ? (
          <p>No families registered yet.</p>
        ) : (
          <ul>
            {families.map((family) => (
              <li key={family.cnic}>
                {family.name} — {maskCnic(family.cnic)} — {family.area} —{" "}
                {STATUS_LABELS[family.status]}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
