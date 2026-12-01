/** True when the query appears in any of the fields (case-insensitive). An empty query matches. */
export function matches(query, ...fields) {
  const needle = query.trim().toLowerCase()
  return (
    !needle ||
    fields.some((field) =>
      String(field ?? '')
        .toLowerCase()
        .includes(needle),
    )
  )
}
