// Deterministic mock data: 40 profiles, 10 of which have already liked the user.
const women = ["Aanya","Isha","Meera","Riya","Saanvi","Tara","Kavya","Nisha","Diya","Anika","Pooja","Sneha","Priya","Zoya","Ritika","Mansi","Neha","Aditi","Shreya","Naina"];
const men = ["Aarav","Rohan","Kabir","Vihaan","Arjun","Dev","Ishaan","Karan","Neel","Rahul","Siddharth","Yash","Varun","Aryan","Manav","Tanmay","Harsh","Omkar","Samar","Pranav"];
const places = ["COEP, Pune","MIT-WPU, Pune","Symbiosis, Pune","FLAME University, Pune","Fergusson College, Pune","VIT, Pune","Baner, Pune","Koregaon Park, Pune","Kothrud, Pune","Hinjewadi, Pune"];
const interests = ["Coffee","Football","Indie music","Trekking","Photography","Stand-up comedy","Anime","Cricket","Baking","Chess","Cycling","Open mic nights","Street food","Reading","Gaming","Yoga","Podcasts","Travel","Painting","Badminton"];
const bioA = ["Chai over coffee, always.","Plays guitar badly but with confidence.","Weekend trekker.","Will talk about movies for hours.","Competitive about board games.","Always hunting for the best misal.","Sunrise person, sadly.","Collects playlists.","Has opinions about fonts.","Professional overthinker."];
const bioB = ["Looking for someone to explore the city with.","Ask me about my last trip.","Shy at first, loud later.","Fluent in memes.","Currently learning to cook.","Will beat you at badminton.","Big on good conversations.","Dog person, no debate.","Here for the plot twists.","Hit me with your book recommendations."];
const LIKES_ME = new Set([3, 5, 8, 12, 15, 19, 22, 26, 31, 37]);

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildSeed() {
  const rand = mulberry32(42);
  const profiles = [];
  for (let i = 0; i < 40; i++) {
    const female = i < 20;
    const id = i + 1;
    profiles.push({
      id,
      name: female ? women[i] : men[i - 20],
      age: 19 + Math.floor(rand() * 11),
      photo: `https://randomuser.me/api/portraits/${female ? "women" : "men"}/${(i % 20) * 3 + (female ? 5 : 8)}.jpg`,
      bio: `${bioA[Math.floor(rand() * 10)]} ${bioB[Math.floor(rand() * 10)]}`,
      city: places[Math.floor(rand() * places.length)],
      interests: shuffle(interests, rand).slice(0, 3),
      likesMe: LIKES_ME.has(id), // server-side only, never sent to the client
    });
  }
  // Stored feed order is random, so ordering can't hint at who liked the user.
  const order = shuffle(profiles.map((p) => p.id), rand);
  return { profiles, order, swipes: {}, matches: [] };
}
