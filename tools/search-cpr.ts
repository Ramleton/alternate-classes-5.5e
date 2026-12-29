import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const GITHUB_OWNER = 'chrisk123999';
const GITHUB_REPO = 'chris-premades';
const DEFAULT_BRANCH = 'v13';
const MACROS_PREFIX = 'scripts/macros/';
const ALLOWED_EXTENSIONS = new Set(['.js', '.ts', '.mjs', '.cjs', '.json']);
const FETCH_CONCURRENCY = 20;
const MAX_RESULTS = 10;
const MAX_SNIPPETS_PER_FILE = 3;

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
  'Searches chris-premades scripts/macros on GitHub (case-insensitive). ' +
    'Accepts one or more space-separated terms or keywords (e.g. "reroll attack dialog"). ' +
    'Returns the top matching file paths ranked by how many terms match, ' +
    'along with short matching line snippets.',
  {
    query: z
      .string()
      .min(1)
      .describe(
        'Short space-separated keywords to match (e.g. "reroll attack" or "workflowUtils dialog").',
      ),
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

    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0);

    const ranked: {
      path: string;
      score: number;
      snippets: string[];
    }[] = [];

    for (const [path, content] of files.entries()) {
      const lowerPath = path.toLowerCase();
      const lowerContent = content.toLowerCase();

      let score = 0;
      for (const term of terms) {
        if (lowerPath.includes(term)) score += 3; // Weight filename matches higher
        if (lowerContent.includes(term)) score += 1;
      }

      if (score === 0) continue;

      // Extract a few short matching lines so the model sees context immediately
      const lines = content.split(/\r?\n/);
      const snippets: string[] = [];
      for (
        let i = 0;
        i < lines.length && snippets.length < MAX_SNIPPETS_PER_FILE;
        i++
      ) {
        const lowerLine = lines[i].toLowerCase();
        if (terms.some((t) => lowerLine.includes(t))) {
          const trimmed = lines[i].trim().slice(0, 120);
          snippets.push(`  L${i + 1}: ${trimmed}`);
        }
      }

      ranked.push({ path, score, snippets });
    }

    ranked.sort((a, b) => b.score - a.score);
    const top = ranked.slice(0, MAX_RESULTS);

    if (top.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No matching files found for "${query}" on branch "${branch}". Try fewer or different keywords.`,
          },
        ],
      };
    }

    const formatted = top
      .map(
        (item) =>
          `${item.path} (score: ${item.score})\n${item.snippets.join('\n')}`,
      )
      .join('\n\n');

    return {
      content: [
        {
          type: 'text',
          text: `Top ${top.length} of ${ranked.length} matches:\n\n${formatted}`,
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
