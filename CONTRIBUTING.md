# Contributing

## Commit messages and releases

This repository uses [Conventional Commits](https://www.conventionalcommits.org/) to generate release notes and determine version bumps. Use a conventional pull request title when merging changes to `main`, especially when the repository merges pull requests by squashing commits.

Common commit types include:

- `feat`: a new feature
- `fix`: a bug fix
- `perf`: a performance improvement
- `docs`, `test`, `build`, `ci`, `refactor`, and `chore`: changes that generally do not create a release on their own

Add `!` after the type or scope, or include a `BREAKING CHANGE:` footer, to mark an incompatible change. While the project is in beta, breaking changes advance the minor version within `0.x` and GitHub releases are marked as prereleases.

Release Please opens or updates a release pull request on `main` when it finds release-worthy commits. The pull request updates the package version and `CHANGELOG.md`. Merging it creates the corresponding Git tag and published GitHub release with generated notes.
