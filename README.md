# NearMiss AI

**Early-warning intelligence for safer rural roads and highways.**

NearMiss AI is a software prototype for organising road-observation evidence into a human-reviewed workflow, intended to align with the road-safety theme **Safer Speeds on Rural Roads and Highways**. Its interface demonstrates how authorised dashcam/CCTV observations could be triaged, linked to road segments, reviewed for context, and exported for engineering or field teams. This build does not measure vehicle speed; any future speed estimation would require calibrated video or trusted telemetry and validation.

> **Prototype boundary:** this repository contains a frontend workflow demo with synthetic sample data. It does **not** contain a trained computer-vision model, a crash-prediction system, a connected backend, or a validated road-risk score. The dashboard's scores and candidate events are illustrative UI data only. Uploaded video files stay in the local browser session and are **not** transmitted or analysed.

## Product at a glance

- **Overview dashboard** — synthetic queue indicators, sample activity chart, segment watchlist, and review status.
- **Road segment register** — searchable and filterable records, priority labels, a demo index, and segment detail panels.
- **Evidence review workflow** — candidate event cards, reviewer status updates, confidence display, context notes, and local video intake affordance.
- **Reports and exports** — downloadable UTF-8 CSV files for the demo segment register and synthetic review queue.
- **Governance-first interface** — explicit synthetic-data labels, human-review guardrails, privacy preferences, and operational limitations.
- **Responsive UI** — desktop, tablet and mobile layouts; keyboard focus states and reduced-motion support.

## Screens / modules

| Module | What it demonstrates |
| --- | --- |
| Overview | How a road-safety team could see candidate evidence and decide what to review next. |
| Road segments | A segment-level register with priorities, review status and explanatory context. |
| Evidence review | A human-in-the-loop queue for confirming, rejecting or requesting context for candidates. |
| Reports & exports | A hand-off pattern for transparent, inspectable CSV data. |
| Settings | Proposed governance defaults and clear statements about what is not enforced in the prototype. |

## Run locally

### Requirements

- Node.js 20 LTS or newer
- npm 10 or newer
- A modern browser

### Setup

```bash
git clone https://github.com/YOUR-USERNAME/nearmiss-ai.git
cd nearmiss-ai
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). No API key or environment configuration is required for the demo.

### Production build

```bash
npm run typecheck
npm run build
npm run preview
```

The static production bundle is written to `dist/`.

## Push this project to GitHub

1. Extract the ZIP into a folder named `nearmiss-ai`.
2. On GitHub, create a **new empty repository** (for example, `nearmiss-ai`). Do not initialise it with a README, licence or `.gitignore`, because these are already included here.
3. Open a terminal in the extracted folder and run the following commands. Replace the example URL with your repository URL.

```bash
git init
git add .
git commit -m "Initial NearMiss AI prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nearmiss-ai.git
git push -u origin main
```

For a graphical workflow, GitHub Desktop can add the extracted folder as a local repository and publish it to your GitHub account. Review the repository's visibility and keep any real or private video data out of the repository.

## Repository structure

```text
nearmiss-ai/
├── public/                  # Static public assets
├── src/
│   ├── data/demo.ts         # Clearly labelled synthetic demo records
│   ├── lib/export.ts        # Client-side CSV export utility
│   ├── App.tsx              # Product shell, pages and demo interactions
│   ├── main.tsx             # React entry point
│   └── styles.css           # Responsive visual system and component styles
├── .env.example             # Placeholder for future service configuration
├── .github/workflows/       # Build validation workflow
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Current behaviour and limitations

| Capability | Status in this repository |
| --- | --- |
| Dashboard and navigation | Implemented in frontend |
| Segment search and filters | Implemented using synthetic records |
| Segment details | Implemented; all content is sample data |
| Review-state updates | Implemented in browser memory for the current session only |
| CSV export | Implemented client-side for synthetic data |
| Video file chooser | Implemented as an intake UI; no upload, storage, frame extraction or inference happens |
| Real-time camera/CCTV integration | Not implemented |
| Computer-vision near-miss detection | Not implemented |
| Calibrated vehicle speed estimation | Not implemented |
| Backend, user accounts and persistent review history | Not implemented |
| Field validation and safety-impact evaluation | Not performed |

## Proposed next-stage architecture

The prototype UI is designed around a future pipeline, not a claim that one exists yet:

1. **Authorised ingestion** — accept video only from approved sources; document purpose, owner, retention and access permissions.
2. **Pre-processing** — verify timestamps and video quality; mask faces/number plates if required by the deployment context; retain traceable source references.
3. **Candidate generation** — run a tested vision pipeline to track road users and flag possible conflict indicators. Keep confidence, calibration status and known blind spots visible.
4. **Human review** — reviewers inspect context before labelling an event as valid, invalid, or requiring more evidence.
5. **Segment aggregation** — aggregate reviewed events only after defining consistent segment boundaries and observation exposure.
6. **Intervention workflow** — use engineering judgement and field assessment to prioritise possible interventions, then evaluate outcomes with follow-up data.

**Do not present candidate conflict indicators as crash predictions.** Exact speed estimation requires appropriate camera calibration and/or trusted telemetry; the current repository provides neither.

## Data and privacy principles

- Use CCTV/dashcam footage only when the data owner has authorised the collection and intended use.
- Apply data minimisation, access controls, retention limits and appropriate anonymisation before handling real footage.
- Record provenance and review history for evidence used in an operational decision.
- Report false positives, missed events, uncertainty and validation limits—not only aggregate scores.
- Keep human review and field context in the decision loop. Do not automate enforcement from a candidate event.
- Synthetic records in `src/data/demo.ts` are fabricated for interface demonstration. They do not represent surveyed locations or validated incidents.

## Verification

The included CI workflow installs the declared npm dependencies, checks TypeScript and builds the production bundle. For reproducible dependency installs in a future maintained release, commit a generated `package-lock.json` from a successful `npm install`. For a local validation:

```bash
npm install
npm run typecheck
npm run build
```

## Roadmap

- [ ] Agree event taxonomy and annotation protocol with road-safety specialists.
- [ ] Assemble an authorised dataset with diverse daylight, night, weather, road-user and camera conditions.
- [ ] Create reviewer-labelled train/validation/test splits and document coverage gaps.
- [ ] Evaluate precision, recall, false-alert burden, missed-event patterns and reviewer agreement.
- [ ] Add a backend with role-based access, audit logs, retention controls and secure media handling.
- [ ] Pilot on a limited set of locations with field teams; measure decision quality and intervention follow-through.
- [ ] Assess outcomes and limitations before any operational or public-safety claims.

## Contributing

See [PROJECT_BRIEF.md](PROJECT_BRIEF.md) for scope and guardrails, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the present and proposed architecture, and [docs/DATA_DICTIONARY.md](docs/DATA_DICTIONARY.md) for field definitions. See [CONTRIBUTING.md](CONTRIBUTING.md) for development and data-handling expectations. Security-related issues should be reported privately; see [SECURITY.md](SECURITY.md).

## License

This project is offered under the MIT License. See [LICENSE](LICENSE).
