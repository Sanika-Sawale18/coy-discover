"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function MatchesPage() {
  const [matches, setMatches] = useState(null);
  useEffect(() => {
    fetch("/api/matches").then((r) => r.json()).then((d) => setMatches(d.matches)).catch(() => setMatches([]));
  }, []);

  return (
    <div className="screen-inner">
      <h1 className="title">Matches</h1>
      {matches === null && <p className="muted">Loading…</p>}
      {matches?.length === 0 && (
        <div className="empty">
          <h2>No matches yet</h2>
          <p>A match shows up here only when you both like each other.</p>
          <Link className="btn primary" href="/discover">Go to Discover</Link>
        </div>
      )}
      <ul className="match-list">
        {matches?.map((m) => (
          <li key={m.id} className="match-row">
            <img src={m.photo} alt="" />
            <div>
              <strong>{m.name}, {m.age}</strong>
              <span>{m.city}</span>
              <p>{m.bio}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
