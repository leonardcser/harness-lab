<p align="center">
  <img src="web/public/favicon.svg" width="56" alt="" />
</p>

<h1 align="center">harness lab</h1>

<p align="center">
  Comparing coding harnesses: what they support, what they cost, how they behave and how they grow.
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

## Add or update a harness

Add or edit `harnesses/<id>/harness.toml` (`name`, `repo`) and `mark.svg`. Keep
the ID stable. Release links default to GitHub tags starting with `v`. Set
`tag_prefix` for other tags (including `""`), or `release_base` to an HTTPS URL
followed by the version, or `false` when no versioned pages exist.

To include that ID in a comparison:

- **Harnesses:** Add or update `web/src/harnesses/reviews/<id>.ts`.
- **Codebase:** Set the branch in `codebase/harnesses/<id>.toml`.
- **Resources and suite:** Use the ID in the external runner and
  [import the run](#add-results).

## Collect the codebase data

```sh
cd codebase
uv run collect.py            # every agent
uv run collect.py smelt pi   # some of them
```

New repositories in the codebase study must be unarchived and have an
open-source license, a terminal app that can run agent tasks, and a commit on
the default branch in the last seven days when selected. Projects with web,
desktop or mobile apps also qualify if they have a terminal app. The usual
minimum is 1,000 GitHub stars, with exceptions for individually requested
projects. These rules apply to new additions, not to agents already in the
study.

## Add results

- **Resources:** from `harness-resource-bench/bench`, run `uv run bench.py run`
  (quick) and `uv run bench.py run --full` (coding workloads) separately.
  Copy `manifest.json`, `summary.json` and `profile.json` of a
  full workload to `data/bench/ID/` or a quick run to `data/bench-quick/ID/`.
  The live page selects the profiles independently. Use complete, non-smoke
  runs from clean measured commits.
  Then run `bun run freeze bench` in `web/` to keep older links working.
- **Suite:** import both full exports as described below.

### Manual Suite refresh

Only Codebase data and GitHub stars refresh on Monday. Run the Suite manually
when refreshing Resources, on an idle machine before or after the benchmark,
never at the same time. Feature reviews are updated separately by hand.

From a clean `harness-suite` checkout with the pinned images prepared:

```sh
uv run python -m dev.paired YYYY-MM-DD
```

Copy only `results/ID.json` and `results/ID-repeat.json` to your machine, not
the raw traces. From `harness-lab/web`:

```sh
bun scripts/import-suite.ts YYYY-MM-DD /path/to/ID.json /path/to/ID-repeat.json
bun run build
```

The import verifies both exports before freezing the previous page. It keeps
the primary in `data/suite/ID.json` and the repeat in `data/suite/ID/repeat.json`.
The site build verifies the pair again. If the observations disagree, the
cell shows both, marked unstable. It contributes to neither scores nor common
coverage.

Import reports gains and losses against the latest verified pair. Each fully
graded harness/check/variant counts once. Gains cannot offset losses. Import
pauses if a harness disappears or losses reach 5% overall or 10% for one
harness. Only after reviewing an intentional change, repeat the import with
`--accept-coverage-change`. This cannot bypass pair or evidence validation.

## Test one harness or compare two locally

For local A/B testing you only need the runner of interest. Add recipes A and B
there. Use `uv run python -m harness_suite run --harness A --harness B --check all`
in Suite, or `uv run bench.py run A B` in Resource Bench's `bench/` on a prepared
host. See each runner's setup instructions. Omit B for one harness.

Selected runs are local comparisons only. Publish one complete campaign per
study. New harnesses join the measured tables at the next refresh.

## License

[MIT](LICENSE)
