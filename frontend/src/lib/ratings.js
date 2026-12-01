export const MAX_SCORE = 5

/** { average, count } for one event or tenant. average is 0 when nobody has rated yet. */
export function ratingSummary(ratings, targetType, targetId) {
  const scores = ratings
    .filter((r) => r.targetType === targetType && r.targetId === targetId)
    .map((r) => r.score)
  const count = scores.length
  const average = count ? scores.reduce((sum, s) => sum + s, 0) / count : 0
  return { average, count }
}

export const userRating = (ratings, userId, targetType, targetId) =>
  ratings.find((r) => r.userId === userId && r.targetType === targetType && r.targetId === targetId)
    ?.score ?? 0
