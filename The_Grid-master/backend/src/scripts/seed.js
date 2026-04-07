import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import Team from "../models/Team.js";
import User from "../models/User.js";
import Challenge from "../models/Challenge.js";
import Submission from "../models/Submission.js";
import { hashFlag } from "../utils/flag.js";

const teams = [
  {
    name: "0xDEADBEEF",
    slug: "0xdeadbeef",
    bio: "Reverse engineering and web exploitation specialists.",
    country: "US",
    avatarUrl: "https://api.dicebear.com/9.x/shapes/svg?seed=0xdeadbeef",
  },
  {
    name: "NullPointers",
    slug: "nullpointers",
    bio: "Full-stack breakers. Loves binary and forensics.",
    country: "CA",
    avatarUrl: "https://api.dicebear.com/9.x/shapes/svg?seed=nullpointers",
  },
  {
    name: "SegFault Squad",
    slug: "segfault-squad",
    bio: "CTF newcomers with elite scripting speed.",
    country: "GB",
    avatarUrl: "https://api.dicebear.com/9.x/shapes/svg?seed=segfaultsquad",
  },
  {
    name: "Shell Shocked",
    slug: "shell-shocked",
    bio: "OSINT + network traffic analysis.",
    country: "DE",
    avatarUrl: "https://api.dicebear.com/9.x/shapes/svg?seed=shellshocked",
  },
];

const users = [
  {
    username: "player1",
    email: "player1@example.com",
    displayName: "Player One",
    role: "player",
    team: "0xdeadbeef",
  },
  {
    username: "player2",
    email: "player2@example.com",
    displayName: "Player Two",
    role: "player",
    team: "nullpointers",
  },
  {
    username: "player3",
    email: "player3@example.com",
    displayName: "Player Three",
    role: "player",
    team: "segfault-squad",
  },
  {
    username: "player4",
    email: "player4@example.com",
    displayName: "Player Four",
    role: "player",
    team: "shell-shocked",
  },
  {
    username: "captain1",
    email: "captain1@example.com",
    displayName: "Captain One",
    role: "captain",
    team: null,
  },
  {
    username: "admin1",
    email: "admin1@example.com",
    displayName: "Admin One",
    role: "admin",
    team: null,
  },
  { username: "gmaster", displayName: "Game Master", email: "gm@example.com", role: "gm", team: null },
];

const challenges = [
  {
    name: "Cookie Monster",
    category: "Web",
    value: 100,
    description:
      "Someone left their cookies out. Inspect browser storage and recover the flag.",
    flag: "FLAG{c00k13s_ar3_d3licious}",
  },
  {
    name: "SQL Injection 101",
    category: "Web",
    value: 200,
    description: "Bypass a vulnerable login form using SQL injection.",
    flag: "FLAG{sql_1nj3ct10n_ftw}",
  },
  {
    name: "Caesar's Secret",
    category: "Crypto",
    value: 100,
    description: "Decode a Caesar cipher.",
    flag: "FLAG{caesar_is_easy}",
  },
  {
    name: "PCAP Detective",
    category: "Forensics",
    value: 300,
    description: "Analyze packet captures for plaintext secrets.",
    flag: "FLAG{wireshark_detective}",
  },
];

async function run() {
  await connectDB();

  await Promise.all([
    Submission.deleteMany({}),
    User.deleteMany({}),
    Team.deleteMany({}),
    Challenge.deleteMany({}),
  ]);

  const playerPassword = process.env.SEED_PLAYER_PASSWORD || "pass123";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";

  // Create users first
  const seededUsers = [];
  for (const u of users) {
    const passwordHash = await bcrypt.hash(
      u.role === "gm" || u.role === "admin" || u.role === "captain" ? adminPassword : playerPassword,
      10,
    );
    const user = await User.create({
      username: u.username,
      email: u.email,
      displayName: u.displayName,
      role: u.role,
      passwordHash,
      team: null, // Will assign later
    });
    seededUsers.push(user);
  }

  const userMap = new Map(seededUsers.map((user) => [user.username, user]));

  // Create teams with captains
  const teamConfigs = [
    { name: "0xDEADBEEF", slug: "0xdeadbeef", captainUsername: "captain1" },
    { name: "NullPointers", slug: "nullpointers", captainUsername: "player2" },
    { name: "SegFault Squad", slug: "segfault-squad", captainUsername: "player3" },
    { name: "Shell Shocked", slug: "shell-shocked", captainUsername: "player4" },
  ];

  const insertedTeams = [];
  for (const config of teamConfigs) {
    const captain = userMap.get(config.captainUsername);
    if (captain) {
      const team = await Team.create({
        name: config.name,
        slug: config.slug,
        bio: `${config.name} team bio.`,
        country: "US",
        avatarUrl: `https://api.dicebear.com/9.x/shapes/svg?seed=${config.slug}`,
        captain: captain._id,
        members: [captain._id],
        score: 0,
      });
      insertedTeams.push(team);

      // Update captain's team
      await User.findByIdAndUpdate(captain._id, { team: team._id });
    }
  }

  const teamMap = new Map(insertedTeams.map((team) => [team.slug, team]));

  // Assign players to teams
  const playerAssignments = [
    { username: "player1", teamSlug: "0xdeadbeef" },
    { username: "player2", teamSlug: "nullpointers" },
    { username: "player3", teamSlug: "segfault-squad" },
    { username: "player4", teamSlug: "shell-shocked" },
  ];

  for (const assignment of playerAssignments) {
    const user = userMap.get(assignment.username);
    const team = teamMap.get(assignment.teamSlug);
    if (user && team) {
      await User.findByIdAndUpdate(user._id, { team: team._id });
      team.members.push(user._id);
      await team.save();
    }
  }

  // Create challenges
  await Challenge.insertMany(
    challenges.map((challenge) => ({
      name: challenge.name,
      category: challenge.category,
      value: challenge.value,
      description: challenge.description,
      flagHash: hashFlag(challenge.flag),
      isActive: true,
      createdBy: seededUsers.find(u => u.role === 'admin')?._id || seededUsers[0]._id,
    })),
  );

  console.log("Seed completed successfully.");
  process.exit(0);
}

run().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
