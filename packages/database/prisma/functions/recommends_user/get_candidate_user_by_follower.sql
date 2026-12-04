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
        -- Pre-aggregate per user so the one-hop join below fans out by distinct
        -- peers rather than (peer x shared followed account).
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
        SELECT cfoh.user_id, cfoh.weight FROM common_followed_one_hop cfoh
            UNION ALL
        SELECT ohf.user_id, ohf.weight FROM one_hop_follows ohf
            UNION ALL
        SELECT cf.user_id, cf.weight FROM common_followed cf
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
$function$