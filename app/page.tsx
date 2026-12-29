import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Register families at the welfare desk.</p>
      <p>
        <Link href="/families">Families</Link>
      </p>
      <p>
        <Link href="/stock">Stock</Link>
      </p>
      <p>
        <Link href="/distribution">Distribution</Link>
      </p>
    </main>
  );
}
