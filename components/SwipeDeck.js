"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import MatchModal from "./MatchModal";

const DISTANCE = 110; // px dragged before a release counts as a swipe
const SPEED = 600; // px/s flick velocity that also counts

const exitVariants = {
  exit: (dir) => ({
    x: dir === "like" ? 700 : -700,
    rotate: dir === "like" ? 22 : -22,
    opacity: 0,
    transition: { duration: 0.28 },
  }),
};

function CardBody({ p }) {
  return (
    <>
      <img src={p.photo} alt={`${p.name}`} draggable={false} />
      <div className="card-info">
        <h2>{p.name}, {p.age}</h2>
        <span className="where">{p.city}</span>
        <p>{p.bio}</p>
        <ul className="chips">{p.interests.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
    </>
  );
}

function TopCard({ profile, onSwipe, dir }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const likeOpacity = useTransform(x, [30, 130], [0, 1]);
  const passOpacity = useTransform(x, [-130, -30], [1, 0]);

  return (
    <motion.article
      className="card top"
      style={{ x, rotate, touchAction: "pan-y" }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={(_, { offset, velocity }) => {
        if (offset.x > DISTANCE || velocity.x > SPEED) onSwipe("like");
        else if (offset.x < -DISTANCE || velocity.x < -SPEED) onSwipe("pass");
      }}
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      variants={exitVariants}
      exit="exit"
      custom={dir}
      whileTap={{ cursor: "grabbing" }}
    >
      <CardBody p={profile} />
      <motion.div className="stamp like" style={{ opacity: likeOpacity }}>Like</motion.div>
      <motion.div className="stamp pass" style={{ opacity: passOpacity }}>Pass</motion.div>
    </motion.article>
  );
}

export default function SwipeDeck() {
  const [cards, setCards] = useState(null);
  const [dir, setDir] = useState("like");
  const [match, setMatch] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/feed");
      const data = await res.json();
      setCards(data.profiles);
    } catch {
      setError("Couldn't load profiles. Check your connection and try again.");
      setCards([]);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const swipe = useCallback(async (direction) => {
    const top = cards?.[0];
    if (!top) return;
    setError("");
    setDir(direction);
    setCards((c) => c.filter((p) => p.id !== top.id)); // optimistic
    try {
      const res = await fetch("/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: top.id, direction }),
      });
      if (res.status === 409) return; // already recorded, keep it removed
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Swipe failed");
      if (data.matched) {
        navigator.vibrate?.(60);
        setMatch(data.profile);
      }
    } catch {
      setError("Couldn't save that swipe. Try again.");
      setCards((c) => [top, ...c.filter((p) => p.id !== top.id)]); // restore
    }
  }, [cards]);

  useEffect(() => {
    const onKey = (e) => {
      if (match) return;
      if (e.key === "ArrowRight") swipe("like");
      if (e.key === "ArrowLeft") swipe("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [swipe, match]);

  const resetDemo = async () => {
    await fetch("/api/reset", { method: "POST" });
    setCards(null);
    load();
  };

  if (cards === null) return <div className="screen-inner"><p className="muted">Loading profiles…</p></div>;

  const [top, next] = cards;

  return (
    <div className="screen-inner deck-screen">
      <h1 className="title">Discover</h1>

      {!top ? (
        <div className="empty">
          <h2>You're all caught up</h2>
          <p>You've seen everyone for now. Check Matches, or come back later for new people.</p>
          <button className="btn ghost" onClick={resetDemo}>Reset demo data</button>
        </div>
      ) : (
        <>
          <div className="deck">
            {next && <article className="card behind" key={`b${next.id}`}><CardBody p={next} /></article>}
            <AnimatePresence custom={dir}>
              <TopCard key={top.id} profile={top} onSwipe={swipe} dir={dir} />
            </AnimatePresence>
          </div>
          <div className="actions">
            <button className="round pass" onClick={() => swipe("pass")} aria-label="Pass">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <button className="round like" onClick={() => swipe("like")} aria-label="Like">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" /></svg>
            </button>
          </div>
        </>
      )}

      {error && <p className="error" role="alert">{error}</p>}
      {match && <MatchModal profile={match} onClose={() => setMatch(null)} />}
    </div>
  );
}
