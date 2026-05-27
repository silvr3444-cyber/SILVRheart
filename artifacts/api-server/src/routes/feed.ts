import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, postsTable, profilesTable } from "@workspace/db";
import {
  ListPostsQueryParams,
  CreatePostBody,
  LikePostParams,
  LikePostBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getPostWithProfile(postId: number) {
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, postId));
  if (!post) return null;
  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, post.profileId));
  return {
    ...post,
    profile: { ...profile, hobbies: profile.hobbies ?? [] },
  };
}

router.get("/posts", async (req, res): Promise<void> => {
  const parsed = ListPostsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { limit, offset } = parsed.data;

  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit ?? 20)
    .offset(offset ?? 0);

  const postsWithProfiles = await Promise.all(
    posts.map(async (post) => {
      const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, post.profileId));
      return {
        ...post,
        profile: { ...profile, hobbies: profile.hobbies ?? [] },
      };
    })
  );

  res.json(postsWithProfiles);
});

router.post("/posts", async (req, res): Promise<void> => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [post] = await db.insert(postsTable).values(parsed.data).returning();
  const postWithProfile = await getPostWithProfile(post.id);
  res.status(201).json(postWithProfile);
});

router.post("/posts/:id/like", async (req, res): Promise<void> => {
  const params = LikePostParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = LikePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [post] = await db
    .update(postsTable)
    .set({ likesCount: sql`${postsTable.likesCount} + 1` })
    .where(eq(postsTable.id, params.data.id))
    .returning();

  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  const postWithProfile = await getPostWithProfile(post.id);
  res.json(postWithProfile);
});

router.get("/feed/trending", async (req, res): Promise<void> => {
  const [totalPostsRow] = await db.select({ count: sql<number>`count(*)::int` }).from(postsTable);
  const [totalProfilesRow] = await db.select({ count: sql<number>`count(*)::int` }).from(profilesTable);

  const topPostRows = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.likesCount))
    .limit(5);

  const topPosts = await Promise.all(
    topPostRows.map(async (post) => {
      const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, post.profileId));
      return {
        ...post,
        profile: { ...profile, hobbies: profile.hobbies ?? [] },
      };
    })
  );

  const topProfiles = await db
    .select()
    .from(profilesTable)
    .orderBy(desc(profilesTable.createdAt))
    .limit(6);

  res.json({
    topPosts,
    topProfiles: topProfiles.map(p => ({ ...p, hobbies: p.hobbies ?? [] })),
    totalPosts: totalPostsRow?.count ?? 0,
    totalProfiles: totalProfilesRow?.count ?? 0,
  });
});

export default router;
