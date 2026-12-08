import { describe, expect, it } from 'vitest';

import routes, { allRoutes } from '../routes';

describe('routes', () => {
  it('has exactly one index route, at the root', () => {
    expect(routes.filter((route) => route.index)).toMatchObject([
      { path: '/' },
    ]);
  });

  // Disabled entries stay in `allRoutes` so re-enabling them is a one-word
  // edit, but the default export is what every menu renders.
  it('keeps disabled routes defined but out of the rendered set', () => {
    const disabled = allRoutes
      .filter((route) => route.enabled === false)
      .map((route) => route.path);

    expect(disabled).toEqual(['/projects', '/writing', '/speaking']);
    for (const path of disabled) {
      expect(routes.map((route) => route.path)).not.toContain(path);
    }
  });
});
