import fs from "fs";
import path from "path";

// Which folder in content/ each kind of file lives in
const FOLDERS = { page: "pages", project: "portfolio", video: "videos" } as const;

export type ContentType = keyof typeof FOLDERS;

export const isContentType = (type: unknown): type is ContentType =>
  typeof type === "string" && Object.hasOwn(FOLDERS, type);

// Path from the root of the repo
const filePath = (type: ContentType, slug: string) => `content/${FOLDERS[type]}/${slug}.md`;

/** The live site can't write files, so there every change is a commit on GitHub. */
export const isLive = () =>
  process.env.VERCEL === "1" ||
  (process.env.NODE_ENV === "production" && Boolean(process.env.GITHUB_TOKEN));

async function askGitHub(file: string, method = "GET", body?: object) {
  if (!process.env.GITHUB_TOKEN) throw new Error("Set GITHUB_TOKEN to save from the live site.");

  const repo = process.env.GITHUB_REPO || "robotwilliams/rw-portfolio";
  const branch = process.env.GITHUB_BRANCH || "main";

  return fetch(`https://api.github.com/repos/${repo}/contents/${file}?ref=${branch}`, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github.v3+json",
      "Content-Type": "application/json",
      "User-Agent": "rw-portfolio-admin",
    },
    body: body && JSON.stringify({ ...body, branch }),
  });
}

// GitHub wants the sha of the version being replaced
async function readFromGitHub(file: string): Promise<{ sha: string; text: string } | null> {
  const response = await askGitHub(file);
  if (response.status === 404) return null;
  if (!response.ok) throw await gitHubError(response);

  const { sha, content } = await response.json();
  return { sha, text: Buffer.from(content, "base64").toString("utf8") };
}

async function gitHubError(response: Response) {
  const { message } = await response.json().catch(() => ({}));
  return new Error(`GitHub API error: ${message || "Unknown error"}`);
}

/** Writes a file. A new one never replaces another, and an edit never brings back a deleted one. */
export async function saveContentFile(
  type: ContentType,
  slug: string,
  text: string,
  { isNew = false } = {}
): Promise<void> {
  const file = filePath(type, slug);
  const check = (exists: boolean) => {
    if (isNew && exists) throw new Error(`A ${type} with this title already exists.`);
    if (!isNew && !exists) throw new Error(`This ${type} was deleted.`);
  };

  if (isLive()) {
    const existing = await readFromGitHub(file);
    check(existing !== null);

    const response = await askGitHub(file, "PUT", {
      message: `${isNew ? "Add" : "Update"} ${type}: ${slug}`,
      content: Buffer.from(text, "utf8").toString("base64"),
      sha: existing?.sha,
    });
    if (!response.ok) throw await gitHubError(response);
    return;
  }

  const fullPath = path.join(process.cwd(), file);
  check(fs.existsSync(fullPath));
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, text, "utf8");
}

/** Removes a file and returns what it said, or null if it was already gone. */
export async function deleteContentFile(type: ContentType, slug: string): Promise<string | null> {
  const file = filePath(type, slug);

  if (isLive()) {
    const existing = await readFromGitHub(file);
    if (!existing) return null;

    const response = await askGitHub(file, "DELETE", {
      message: `Remove ${type}: ${slug}`,
      sha: existing.sha,
    });
    if (!response.ok) throw await gitHubError(response);
    return existing.text;
  }

  const fullPath = path.join(process.cwd(), file);
  if (!fs.existsSync(fullPath)) return null;
  const text = fs.readFileSync(fullPath, "utf8");
  fs.rmSync(fullPath);
  return text;
}
