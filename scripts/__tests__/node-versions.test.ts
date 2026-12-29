import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { parseFrontmatter } from '../../src/lib/frontmatter.mjs';

/** The mise platform of each GitHub-hosted runner the build matrix uses. */
const PLATFORMS: Record<string, string> = {
  'ubuntu-latest': 'linux-x64',
  'windows-latest': 'windows-x64',
  'macos-latest': 'macos-arm64',
};

interface Leg {
  os: string;
  'node-version': number;
}

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');

/** The build matrix as GitHub expands it: every pair, less the exclusions. */
function buildLegs(): Array<{ os: string; version: number }> {
  const workflow = parseFrontmatter(
    `---\n${read('.github/workflows/node.js.yml')}\n---`,
  ).data as {
    jobs: {
      build: {
        strategy: {
          matrix: { os: string[]; 'node-version': number[]; exclude: Leg[] };
        };
      };
    };
  };
  const { matrix } = workflow.jobs.build.strategy;

  return matrix.os
    .flatMap((os) => matrix['node-version'].map((version) => ({ os, version })))
    .filter(
      ({ os, version }) =>
        !matrix.exclude.some(
          (leg) => leg.os === os && leg['node-version'] === version,
        ),
    );
}

// Fork: CI installs with `mise install --locked`, which fails a leg whose Node
// has no entry in mise.lock. The entry is found by the version as requested.
it.each(buildLegs())(
  'mise.lock has Node $version for $os',
  ({ os, version }) => {
    const entry = read('mise.lock')
      .split('[[tools.node]]')
      .find((text) => text.includes(`specifiers = ["${version}"]`));

    expect(entry, 'Run `mise lock`; see AGENTS.md').toBeDefined();
    expect(entry).toContain(`[tools.node."platforms.${PLATFORMS[os]}"]`);
  },
);
