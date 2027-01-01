// Continental cups change their teams every edition. Between editions ESPN's tables
// are still last season's and its team list holds only the early entrants, so neither
// says who is in the new one: the bundled list stays until the new groups are out.
export const CUPS = ['ucl', 'uel', 'lib'];

/** The newest season any table in a standings feed belongs to, or 0. */
function tableSeason(node) {
  const own = node.standings?.entries?.length ? Number(node.standings.season) || 0 : 0;
  return Math.max(own, ...(node.children || []).map(tableSeason));
}

/** True when a cup's tables are for an earlier season than its team list. */
export function betweenEditions(id, teamsFeed, standingsFeed) {
  if (!CUPS.includes(id)) return false;
  const now = Number(teamsFeed.sports[0].leagues[0].year) || 0;
  const tables = tableSeason(standingsFeed);
  return tables > 0 && tables < now;
}
