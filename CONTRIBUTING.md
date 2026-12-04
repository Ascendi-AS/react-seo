# Contributing

Packages live in `packages/*`; `examples/*` are private test apps.

```sh
pnpm install
pnpm check   # typecheck, test, build and package lint for every package
```

## Branches

`main` only accepts pull requests, and only when the `test` check (`.github/workflows/ci.yml`) passes. Every other branch runs the same check on push.

## Releasing

Versions and changelogs are managed with [Changesets](https://changesets.dev); nothing is published by hand.

1. In your PR, run `pnpm changeset`, pick the packages you changed and the bump (patch/minor/major), and commit the generated `.changeset/*.md` file. Changes that shouldn't be released (docs, CI, examples) need no changeset.
2. When the PR is merged, the release workflow opens (or updates) a **Version Packages** PR that bumps the versions and writes the changelogs.
3. When the Version Packages PR is merged, the changed packages are published to npm, with provenance, and tagged with a GitHub release.

Publishing uses npm trusted publishing, so no npm token is stored in GitHub. A **new** package has to be published once by hand, after which it's linked on npmjs.com under *Settings → Trusted publisher → GitHub Actions* (organization `Ascendi-AS`, repository `react-seo`, workflow `release.yml`).
