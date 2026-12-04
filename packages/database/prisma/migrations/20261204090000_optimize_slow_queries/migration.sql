-- Prune expired FeedItemScore cache rows (99.9%+ bloat) before rebuilding indexes
-- so the new composite index is small and fast to build.
DELETE FROM "public"."FeedItemScore"
WHERE "expiresAt" <= NOW() - INTERVAL '1 hour';

-- DropIndex (replaced by composite index leading with userId)
DROP INDEX IF EXISTS "public"."FeedItemScore_userId_idx";

-- CreateIndex
CREATE INDEX "FeedItemScore_userId_score_feedItemId_idx" ON "public"."FeedItemScore"("userId", "score" DESC, "feedItemId" DESC);

-- CreateIndex
CREATE INDEX "FeedItemScore_expiresAt_idx" ON "public"."FeedItemScore"("expiresAt");

-- CreateIndex
CREATE INDEX "PostAttachment_postId_idx" ON "public"."PostAttachment"("postId");

-- CreateIndex
CREATE INDEX "MiniAppRole_miniAppId_idx" ON "public"."MiniAppRole"("miniAppId");

-- get_candidate_topic_by_follower.sql --
-- Pre-aggregate other_user_following by user_id to eliminate multiplicative fan-out
-- when joining back to UserFollowsTopic. Output is mathematically identical.
CREATE OR REPLACE FUNCTION public.get_candidate_topic_by_follower(_id text)
 RETURNS TABLE(topic_id text, score numeric)
 LANGUAGE plpgsql
 PARALLEL SAFE
AS $function$
BEGIN
    RETURN QUERY
    WITH
      current_follows_topic AS (
        SELECT
          uft."topicId" AS topic_id
        FROM "UserFollowsTopic" uft
        WHERE uft."userId" = _id
      ),
      other_user_following AS (
        SELECT
          uft1."userId" AS user_id,
          COUNT(*) AS shared_count
        FROM current_follows_topic AS uft0
        INNER JOIN "UserFollowsTopic" AS uft1 ON uft0.topic_id = uft1."topicId"
        WHERE uft1."userId" <> _id
        GROUP BY uft1."userId"
      ),
      count_other_topics AS (
        SELECT
          uft."topicId" AS topic_id,
          SUM(ouf.shared_count) AS count
        FROM
          other_user_following AS ouf
          INNER JOIN "UserFollowsTopic" AS uft ON ouf.user_id = uft."userId"
        GROUP BY uft."topicId"
      ),
      one_hop_user_follows AS (
        SELECT
          cot.topic_id,
          cot.count AS score
        FROM
          count_other_topics AS cot
          INNER JOIN "Topic" t ON cot.topic_id = t."id"
          LEFT JOIN current_follows_topic cft ON cot.topic_id = cft.topic_id
        WHERE cft.topic_id IS NULL AND t."status" = 'PUBLISHED'
        ORDER BY score DESC
        LIMIT 10
      )

    SELECT
      one_hop_user_follows.topic_id::TEXT,
      one_hop_user_follows.score::NUMERIC
    FROM
      one_hop_user_follows;
END;
$function$;

-- get_candidate_user_by_follower.sql --
-- Pre-aggregate common_followed by user_id to eliminate multiplicative fan-out
-- in common_followed_one_hop. Output is mathematically identical.
CREATE OR REPLACE FUNCTION public.get_candidate_user_by_follower(_id text)
  RETURNS TABLE(user_id text, score numeric)
  LANGUAGE plpgsql
  PARALLEL SAFE
AS $function$
BEGIN
   RETURN QUERY
WITH
    current_user_follows AS (
        SELECT
            ufu."followerId",
            ufu."followingId"
        FROM "UserFollowsUser" ufu
        WHERE ufu."followerId" = _id
    ),
    one_hop_follows AS (
        SELECT
            uf1."followingId" AS user_id,
            COUNT(*)::BIGINT AS weight
        FROM current_user_follows AS uf0
        INNER JOIN "UserFollowsUser" AS uf1 ON uf0."followingId" = uf1."followerId"
        WHERE uf1."followingId" <> uf0."followerId"
        GROUP BY uf1."followingId"
    ),
    common_followed AS (
        SELECT
            uf1."followerId" AS user_id,
            COUNT(*)::BIGINT AS weight
        FROM current_user_follows AS uf0
        INNER JOIN "UserFollowsUser" AS uf1 ON uf0."followingId" = uf1."followingId"
        WHERE uf1."followerId" <> _id
        GROUP BY uf1."followerId"
    ),
    common_followed_one_hop AS (
        SELECT
            uf."followingId" AS user_id,
            SUM(cf.weight)::BIGINT AS weight
        FROM common_followed AS cf
        INNER JOIN "UserFollowsUser" AS uf ON cf."user_id" = uf."followerId"
        WHERE uf."followingId" <> _id
        GROUP BY uf."followingId"
    ),
    candidate_user AS (
        SELECT user_id, weight FROM common_followed_one_hop
            UNION ALL
        SELECT user_id, weight FROM one_hop_follows
            UNION ALL
        SELECT user_id, weight FROM common_followed
    ),
    count_candidate_user AS (
        SELECT
            cu.user_id,
            SUM(cu.weight) AS score
        FROM
            candidate_user cu
        GROUP BY cu.user_id
    ),
    filtered_candidate_user AS (
        SELECT
            ccu.user_id,
            ccu.score
        FROM
            count_candidate_user ccu
            INNER JOIN "User" u ON ccu.user_id = u.id
            LEFT JOIN current_user_follows cuf ON ccu.user_id = cuf."followingId"
        WHERE u."status" = 'ACTIVE' AND cuf."followingId" IS NULL
        ORDER BY score DESC
        LIMIT 10
    )

SELECT
    filtered_candidate_user.user_id::TEXT,
    filtered_candidate_user.score::NUMERIC
FROM
    filtered_candidate_user;
END;
$function$;
