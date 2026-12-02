import fs from "node:fs";
import path from "node:path";
import { buildSeed } from "./seed-data.mjs";

// Strip server-only fields. Nothing about who liked the user may leave the server.
const toPublic = ({ likesMe, ...rest }) => rest;

export function createStore(file = process.env.DB_FILE || path.join(process.cwd(), "data", "db.json")) {
  function save(db) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, file); // atomic write
  }
  function load() {
    if (!fs.existsSync(file)) save(buildSeed());
    return JSON.parse(fs.readFileSync(file, "utf8"));
  }

  return {
    /** Profiles not yet swiped on, in stable random order, without likesMe. */
    getFeed() {
      const db = load();
      const byId = new Map(db.profiles.map((p) => [p.id, p]));
      return db.order.filter((id) => !(id in db.swipes)).map((id) => toPublic(byId.get(id)));
    },

    /** Records a swipe. Only a like on someone who already liked the user creates a match. */
    swipe(profileId, direction) {
      if (direction !== "like" && direction !== "pass") return { ok: false, status: 400, error: "direction must be 'like' or 'pass'" };
      if (!Number.isInteger(profileId)) return { ok: false, status: 400, error: "profileId must be an integer" };
      const db = load();
      const profile = db.profiles.find((p) => p.id === profileId);
      if (!profile) return { ok: false, status: 404, error: "Profile not found" };
      if (profileId in db.swipes) return { ok: false, status: 409, error: "Already swiped on this profile" };

      db.swipes[profileId] = { direction, at: new Date().toISOString() };
      const matched = direction === "like" && profile.likesMe === true;
      if (matched) db.matches.push({ profileId, at: new Date().toISOString() });
      save(db);
      return { ok: true, matched, profile: matched ? toPublic(profile) : null };
    },

    /** Mutual matches, newest first. */
    getMatches() {
      const db = load();
      const byId = new Map(db.profiles.map((p) => [p.id, p]));
      return [...db.matches].reverse().map((m) => ({ ...toPublic(byId.get(m.profileId)), matchedAt: m.at }));
    },

    /** Demo helper: wipe swipes and matches. */
    reset() {
      save(buildSeed());
    },
  };
}
