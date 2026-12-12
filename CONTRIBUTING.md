# Contributing

The repository is a documentation and design scaffold. The playable game is not implemented yet.

## Propose a change

- Describe the player-facing change and why it is needed.
- Label material as documented history, model assumption, or fiction.
- Add a source for historical claims. Mark claims unverified until the source and its scope have been checked.
- For assets, record the source, licence, and verification date in `NOTICE.md`.
- Keep story content, model logic, and rendering in separate files when implementation begins.

## Run the project

When `index.html` exists, open it in a browser. During development, start a local server in the repository root:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Add tests

The `tests/` folder is planned but does not exist yet. When model code is added, include checks for water and salt accounting, allowed state ranges, reproducibility with a fixed random seed, and budget constraints. Add keyboard and small-screen checks for interface changes. Do not describe tests as passing until they have been run.
