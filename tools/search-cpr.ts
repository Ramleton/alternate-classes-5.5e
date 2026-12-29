import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const GITHUB_OWNER = 'chrisk123999';
const GITHUB_REPO = 'chris-premades';
const DEFAULT_BRANCH = 'v13';
const MACROS_PREFIX = 'scripts/macros/';
const ALLOWED_EXTENSIONS = new Set(['.js', '.ts', '.mjs', '.cjs', '.json']);
const FETCH_CONCURRENCY = 20;

interface CachedBranch {
  commitSha: string;
  files: Map<string, string>;
}

const branchCache = new Map<string, CachedBranch>();

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'search-cpr-mcp',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function getLatestCommitSha(branch: string): Promise<string> {
  const url =
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}` +
    `/branches/${encodeURIComponent(branch)}`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(
      `Failed to resolve branch "${branch}": ${res.status} ${res.statusText}`,
    );
  }
  const data = (await res.json()) as { commit: { sha: string } };
  return data.commit.sha;
}

async function fetchMacroPaths(commitSha: string): Promise<string[]> {
  const url =
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}` +
    `/git/trees/${commitSha}?recursive=1`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(
      `Failed to fetch tree for "${commitSha}": ${res.status} ${res.statusText}`,
    );
  }
  const data = (await res.json()) as {
    tree: { path: string; type: string }[];
  };
  return data.tree
    .filter((entry) => {
      if (entry.type !== 'blob' || !entry.path.startsWith(MACROS_PREFIX)) {
        return false;
      }
      const extIndex = entry.path.lastIndexOf('.');
      if (extIndex === -1) return false;
      return ALLOWED_EXTENSIONS.has(entry.path.slice(extIndex));
    })
    .map((entry) => entry.path);
}

async function loadBranchFiles(branch: string): Promise<Map<string, string>> {
  const commitSha = await getLatestCommitSha(branch);
  const existing = branchCache.get(branch);
  if (existing && existing.commitSha === commitSha) {
    return existing.files;
  }

  const paths = await fetchMacroPaths(commitSha);
  const files = new Map<string, string>();

  for (let i = 0; i < paths.length; i += FETCH_CONCURRENCY) {
    const batch = paths.slice(i, i + FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (path) => {
        const rawUrl =
          `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}` +
          `/${commitSha}/${path}`;
        const res = await fetch(rawUrl);
        if (res.ok) {
          files.set(path, await res.text());
        }
      }),
    );
  }

  branchCache.set(branch, { commitSha, files });
  return files;
}

const server = new McpServer({
  name: 'search-cpr',
  version: '1.0.0',
});

server.tool(
  'search-cpr',
  'Recursively searches chris-premades scripts/macros on GitHub ' +
    '(case-insensitive) for a text query and returns matching file paths.',
  {
    query: z.string().min(1).describe('Case-insensitive text to search for'),
    branch: z
      .string()
      .default(DEFAULT_BRANCH)
      .describe(`GitHub branch to search (defaults to "${DEFAULT_BRANCH}")`),
  },
  async ({ query, branch }) => {
    let files: Map<string, string>;
    try {
      files = await loadBranchFiles(branch);
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `GitHub search failed: ${(err as Error).message}`,
          },
        ],
      };
    }

    const needle = query.toLowerCase();
    const matches: string[] = [];

    for (const [path, content] of files.entries()) {
      if (
        path.toLowerCase().includes(needle) ||
        content.toLowerCase().includes(needle)
      ) {
        matches.push(path);
      }
    }

    if (matches.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No matching files found for "${query}" on branch "${branch}".`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: matches.join('\n'),
        },
      ],
    };
  },
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('search-cpr MCP error:', err);
  process.exit(1);
});
