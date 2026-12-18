# PreceptorOS

PreceptorOS brings together local-first software, reproducible evaluations and an accessible world for learning by doing. This is the public project repository.

## Sovereign energy and independent local AI

PreceptorOS studies how people can understand and measure energy use, run useful AI on hardware they control, and stay productive when an internet connection or cloud provider is unavailable. Use local execution where the machine can meet the task; use the web or cloud when it provides a concrete benefit such as public access, collaboration or compute that is not available locally. Teach the difference with reproducible examples and clearly scoped measurements, not assumptions about energy savings or solar power.

This repository is the public entry point for services, OpenWorld and published research; it does not operate the private app or confer authority to deploy.

| Start here | What you'll find |
|---|---|
| [Business](https://preceptoros.org/business/) | Specialised software and model trials, with evidence and limitations. |
| [Benchmarks](https://preceptoros.org/business/#benchmarks) | Dated measurements, baselines and reproducibility notes. |
| [OpenWorld](https://preceptoros.org/openworld/) | An interactive world and learning experiences. Its stories stand on their own. |
| [Model catalog](https://preceptoros.org/models/catalog.json) | Public model descriptions and references. |
| [David's profile](https://github.com/piskyRpapalo) | The project creator's public portfolio. |

## Navigate the public source

| Need | Start here |
|---|---|
| Find the public experience | [Public site files](public/) and the service and OpenWorld links above. |
| Find a model or its evidence | [Model catalogue](public/models/catalog.json). Read the card by ID and follow its evidence; a listed model is not a live service. |
| Reproduce research | [Lab benchmark index](https://github.com/piskyRpapalo/lab/blob/main/benchmarks/README.md) and [Study method](https://github.com/piskyRpapalo/study/blob/main/08-ai-fluency.md). |
| Inspect tests or release verification | [Browser checks](atlas/), [tests](tests/) and the technical steps in [DEPLOY.md](DEPLOY.md). These do not grant publication authority. |

**Cold read:** start with this README, open the catalogue, and read the named record at the revision you are reviewing. Report its ID, revision, observed result and limitation. Do not treat private data or unpublished artifacts as available; report `NO_DATA` with the cause instead. Keep public evidence at its original source instead of duplicating cards across repositories.

## Contributing

Start with the user-facing result or the smallest reproducible problem. Include the relevant revision, how you checked it and any limits. Distinguish a proposal, a passing test, a merged change and a deployed result. Follow the repository's review and publication checks.

PreceptorOS offers specialised local-first software and model services. We do not distribute a downloadable app. Selected published models run in the browser as chunks or web functions; the private deployment workflow is not part of this public repository.
