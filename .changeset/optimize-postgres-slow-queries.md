---
'@api/backoffice': patch
'@pple-today/database': patch
---

Optimize top PostgreSQL slow queries across feed, recommendation functions, and address lookups: add missing indexes on `PostAttachment(postId)`, `FeedItemScore(userId, score DESC, feedItemId DESC)`, `FeedItemScore(expiresAt)`, and `MiniAppRole(miniAppId)`; prune expired `FeedItemScore` cache rows in the migration and opportunistically on regeneration; pre-aggregate co-follower CTEs in `get_candidate_topic_by_follower` and `get_candidate_user_by_follower`; split logged-in feed hydration and pre-resolve candidate IDs in topic/following feeds; and cache static Thai address lookups in memory.
