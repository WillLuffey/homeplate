// Removes Claude's attribution lines from the top and bottom of pull request, issue, comment and review bodies (AGENTS.md, rule 2).
// Run by .github/workflows/strip-attribution.yml. Bodies are untrusted text: they are only ever read
// from the API and sent back as JSON, never put in a command line.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SESSION_URL = String.raw`https://claude\.ai/code/(?:session_|project/)[^\s<>()\]]*`;

// Each pattern has to match a whole line, so a sentence that only talks about these lines is kept.
const ATTRIBUTION_LINES = [
  /^<!--\s*claude-projects-attribution:[^>]*-->$/i,
  /^(?:🤖\s*)?[_*]{0,2}Generated (?:with|by) \[?Claude Code\]?(?:\([^()\s]*\))?\.?[_*]{0,2}$/iu,
  /^[_*]{0,2}Requested by \*\*[^*]+\*\*(?: · \[[^\]]*\]\(https:\/\/claude\.ai\/[^()\s]*\))?[_*]{0,2}$/i,
  /^Co-Authored-By:[^<]*<[^<>\s]+@anthropic\.com>$/i,
  /^Claude-Session:\s*\S+$/i,
  new RegExp(`^[_*]{0,2}(?:<${SESSION_URL}>|${SESSION_URL}|\\[[^\\]]*\\]\\(${SESSION_URL}\\))[_*]{0,2}$`, 'i'),
];

// Indented to column four (by spaces, or a tab after up to three of them) is a code block in Markdown.
const isCode = (line) => /^(?: {4}| {0,3}\t)/.test(line);
const isAttribution = (line) => !isCode(line) && ATTRIBUTION_LINES.some((re) => re.test(line.trim()));

/**
 * The body without the attribution lines at its top and bottom. Returns the input itself when there is nothing to remove.
 * Tools add these lines around a body, so anything in between, such as a quoted example, is never touched.
 */
export function stripAttribution(body) {
  if (!body) return body;
  const eol = body.includes('\r\n') ? '\r\n' : '\n';
  const lines = body.split(/\r?\n/);
  const blank = (i) => !lines[i].trim();

  let start = 0;
  for (let i = 0; i < lines.length && (blank(i) || isAttribution(lines[i])); i++) if (!blank(i)) start = i + 1;
  while (start && start < lines.length && blank(start)) start++;

  let end = lines.length;
  let footer = false;
  let ruleNext = false; // one rule goes with each attribution line, so one the author wrote above it stays
  for (let i = lines.length - 1; i >= start; i--) {
    if (blank(i)) continue;
    // The rule that set a footer apart goes with it. Without a blank line above, "---" is a heading underline.
    const rule = ruleNext && lines[i].trim() === '---' && !isCode(lines[i]) && (i === 0 || blank(i - 1));
    if (!rule && !isAttribution(lines[i])) break;
    footer = true;
    ruleNext = !rule;
    end = i;
  }
  if (footer) while (end > start && blank(end - 1)) end--;

  return start || footer ? lines.slice(start, end).join(eol) : body;
}

/** Where to read and write the body an event is about, or null if the event is not one to act on. */
export function target(eventName, event) {
  const repo = event.repository.full_name;
  const owner = event.repository.owner.login;
  const mine = (item) => item?.user?.login === owner; // other people's words are never edited
  const base = `/repos/${repo}`;
  // Review events from a fork only get a read-only token.
  if (eventName.startsWith('pull_request_review') && event.pull_request.head?.repo?.full_name !== repo) return null;
  if (eventName === 'pull_request_target' && mine(event.pull_request)) return { path: `${base}/pulls/${event.pull_request.number}`, method: 'PATCH' };
  if (eventName === 'issues' && mine(event.issue)) return { path: `${base}/issues/${event.issue.number}`, method: 'PATCH' };
  if (eventName === 'issue_comment' && mine(event.comment)) return { path: `${base}/issues/comments/${event.comment.id}`, method: 'PATCH' };
  if (eventName === 'pull_request_review_comment' && mine(event.comment)) return { path: `${base}/pulls/comments/${event.comment.id}`, method: 'PATCH' };
  if (eventName === 'pull_request_review' && mine(event.review)) return { path: `${base}/pulls/${event.pull_request.number}/reviews/${event.review.id}`, method: 'PUT' };
  return null;
}

export async function run(env = process.env, request = fetch) {
  const found = target(env.GITHUB_EVENT_NAME, JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, 'utf8')));
  if (!found) return 'skipped';
  const url = `${env.GITHUB_API_URL || 'https://api.github.com'}${found.path}`;
  const headers = { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'strip-attribution' };
  const call = async (init) => {
    const res = await request(url, { ...init, headers });
    if (!res.ok) throw new Error(`${init.method} ${found.path} answered ${res.status}`);
    return res.json();
  };
  // Read the body again rather than trusting the event, which may be older than a later edit.
  const { body } = await call({ method: 'GET' });
  const clean = stripAttribution(body);
  if (clean === body) return 'clean';
  // GitHub refuses an empty comment or review, so one that was only attribution becomes an invisible note.
  const emptyOk = env.GITHUB_EVENT_NAME === 'pull_request_target' || env.GITHUB_EVENT_NAME === 'issues';
  await call({ method: found.method, body: JSON.stringify({ body: clean.trim() || emptyOk ? clean : '<!-- removed -->' }) });
  return 'stripped';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(await run());
