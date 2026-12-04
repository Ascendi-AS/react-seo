# Contributing

Packages live in `packages/*`; `examples/*` are private test apps.

```sh
pnpm install
pnpm check   # typecheck, test, build and package lint for every package
```

## Branches

Push to any branch other than `main` and CI runs the `test` check (`.github/workflows/ci.yml`). `main` only accepts pull requests, and only once `test` passes on the PR's branch; you merge your own PR.

## Releasing

Every update to `main` publishes the packages whose version isn't on npm yet (`.github/workflows/release.yml`), with provenance and a GitHub release. Nothing is published by hand.

To release a change, run this in your branch before opening the PR and commit the result:

```sh
pnpm bump
```

It asks which packages changed and how (patch/minor/major), then bumps their versions and writes their `CHANGELOG.md`. Changes that shouldn't be released (docs, CI, examples) skip this step. CI fails if a changeset was added without being versioned (`pnpm changeset version` fixes that).

Publishing uses npm trusted publishing, so no npm token is stored in GitHub. A **new** package has to be published once by hand, after which it's linked on npmjs.com under *Settings → Trusted publisher → GitHub Actions* (organization `Ascendi-AS`, repository `react-seo`, workflow `release.yml`).
