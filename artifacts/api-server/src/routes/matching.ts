import { Router, type IRouter } from "express";
import { eq, or, and } from "drizzle-orm";
import { db, profilesTable, likesTable, matchesTable } from "@workspace/db";
import {
  LikeProfileBody,
  ListMatchesQueryParams,
  GetChemistryScoreParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function calcChemistry(profileA: { hobbies: string[] | null }, profileB: { hobbies: string[] | null }) {
  const hobbiesA = profileA.hobbies ?? [];
  const hobbiesB = profileB.hobbies ?? [];
  const shared = hobbiesA.filter(h => hobbiesB.includes(h)).length;
  const total = new Set([...hobbiesA, ...hobbiesB]).size || 1;
  const base = Math.floor((shared / total) * 60) + Math.floor(Math.random() * 30) + 10;
  return Math.min(100, base);
}

router.post("/likes", async (req, res): Promise<void> => {
  const parsed = LikeProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fromProfileId, toProfileId, action } = parsed.data;

  await db.insert(likesTable).values({ fromProfileId, toProfileId, action }).onConflictDoNothing();

  if (action === "pass") {
    res.json({ isMatch: false, action });
    return;
  }

  // Check mutual like
  const [mutualLike] = await db
    .select()
    .from(likesTable)
    .where(
      and(
        eq(likesTable.fromProfileId, toProfileId),
        eq(likesTable.toProfileId, fromProfileId),
        eq(likesTable.action, "like"),
      )
    );

  if (!mutualLike) {
    res.json({ isMatch: false, action });
    return;
  }

  // Check if match already exists
  const [existingMatch] = await db
    .select()
    .from(matchesTable)
    .where(
      or(
        and(eq(matchesTable.profileAId, fromProfileId), eq(matchesTable.profileBId, toProfileId)),
        and(eq(matchesTable.profileAId, toProfileId), eq(matchesTable.profileBId, fromProfileId)),
      )
    );

  if (existingMatch) {
    const [pA] = await db.select().from(profilesTable).where(eq(profilesTable.id, existingMatch.profileAId));
    const [pB] = await db.select().from(profilesTable).where(eq(profilesTable.id, existingMatch.profileBId));
    res.json({
      isMatch: true,
      action,
      match: {
        id: existingMatch.id,
        profileA: { ...pA, hobbies: pA.hobbies ?? [] },
        profileB: { ...pB, hobbies: pB.hobbies ?? [] },
        chemistryScore: existingMatch.chemistryScore,
        lastMessage: null,
        lastMessageAt: null,
        createdAt: existingMatch.createdAt,
      },
    });
    return;
  }

  const [pA] = await db.select().from(profilesTable).where(eq(profilesTable.id, fromProfileId));
  const [pB] = await db.select().from(profilesTable).where(eq(profilesTable.id, toProfileId));

  const chemistry = calcChemistry(pA, pB);
  const [match] = await db.insert(matchesTable).values({ profileAId: fromProfileId, profileBId: toProfileId, chemistryScore: chemistry }).returning();

  res.json({
    isMatch: true,
    action,
    match: {
      id: match.id,
      profileA: { ...pA, hobbies: pA.hobbies ?? [] },
      profileB: { ...pB, hobbies: pB.hobbies ?? [] },
      chemistryScore: match.chemistryScore,
      lastMessage: null,
      lastMessageAt: null,
      createdAt: match.createdAt,
    },
  });
});

router.get("/matches", async (req, res): Promise<void> => {
  const parsed = ListMatchesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { profileId } = parsed.data;

  const matchRows = await db
    .select()
    .from(matchesTable)
    .where(
      or(
        eq(matchesTable.profileAId, profileId),
        eq(matchesTable.profileBId, profileId),
      )
    )
    .orderBy(matchesTable.createdAt);

  const result = await Promise.all(
    matchRows.map(async (m) => {
      const [pA] = await db.select().from(profilesTable).where(eq(profilesTable.id, m.profileAId));
      const [pB] = await db.select().from(profilesTable).where(eq(profilesTable.id, m.profileBId));

      return {
        id: m.id,
        profileA: { ...pA, hobbies: pA.hobbies ?? [] },
        profileB: { ...pB, hobbies: pB.hobbies ?? [] },
        chemistryScore: m.chemistryScore,
        lastMessage: null,
        lastMessageAt: null,
        createdAt: m.createdAt,
      };
    })
  );

  res.json(result);
});

router.get("/matches/:id/chemistry", async (req, res): Promise<void> => {
  const params = GetChemistryScoreParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, params.data.id));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  const chemistry = match.chemistryScore;
  const replyChance = Math.min(100, chemistry + Math.floor(Math.random() * 15) - 5);
  const compatibility = chemistry >= 70 ? "High" : chemistry >= 40 ? "Medium" : "Low";

  res.json({ matchId: match.id, chemistry, replyChance, compatibility });
});

export default router;
