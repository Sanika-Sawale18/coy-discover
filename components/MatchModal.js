"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function MatchModal({ profile, onClose }) {
  return (
    <motion.div className="match-overlay" role="dialog" aria-modal="true" aria-label="It's a match"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.img src={profile.photo} alt={profile.name} className="match-photo"
        initial={{ scale: 0.4, rotate: -12 }} animate={{ scale: 1, rotate: -3 }}
        transition={{ type: "spring", stiffness: 220, damping: 14 }} />
      <h2>It's a match!</h2>
      <p>You and {profile.name} both liked each other.</p>
      <div className="match-actions">
        <Link href="/matches" className="btn primary" onClick={onClose}>View matches</Link>
        <button className="btn ghost" onClick={onClose} autoFocus>Keep swiping</button>
      </div>
    </motion.div>
  );
}
