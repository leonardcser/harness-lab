<p align="center">
  <img src="web/public/favicon.svg" width="56" alt="" />
</p>

<h1 align="center">harness lab</h1>

<p align="center">
  Comparing coding agents: what they cost, how they behave and how they grow.
  <br />
  <a href="https://leonardcser.github.io/harness-lab"><strong>See the results</strong></a>
</p>

| Study     | Question                        | Where it runs                                                                   |
| --------- | ------------------------------- | ------------------------------------------------------------------------------- |
| Resources | What do they cost your machine? | [harness-resource-bench](https://github.com/leonardcser/harness-resource-bench) |
| Suite     | How do the agents behave?       | [harness-suite](https://github.com/leonardcser/harness-suite)                   |
| Codebase  | How do they grow?               | Here, every Monday, by the [Data](.github/workflows/data.yml) workflow          |

## Build the site

```sh
cd web
bun install
bun run dev      # or: build, preview, lint, test
```

## Collect the codebase data

```sh
cd codebase
uv run collect.py            # every agent
uv run collect.py smelt pi   # some of them
```

## Add results

- **Resources:** copy `manifest.json`, `summary.json` and `profile.json` of a
  harness-resource-bench run to `data/bench/ID/`.
- **Suite:** copy a harness-suite export to `data/suite/ID.json`.

Then run `bun run freeze` in `web/`. It keeps the page of the older run, so its
link keeps working.

## License

[MIT](LICENSE)
