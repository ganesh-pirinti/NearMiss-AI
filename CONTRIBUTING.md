# Contributing

Thank you for helping improve NearMiss AI. This repository is currently a frontend prototype, and contributions should preserve the distinction between demonstrated UI behaviour and capabilities that are not yet implemented.

## Development workflow

1. Install Node.js 20+ and npm 10+.
2. Run `npm install`.
3. Start the development server with `npm run dev`.
4. Before opening a pull request, run `npm run typecheck` and `npm run build`.
5. Keep changes focused and describe the user-facing impact, limitations and how you tested them.

## Code and UI expectations

- Prefer small, typed components and clear names.
- Keep layouts responsive and keyboard-accessible; preserve visible focus indicators.
- Do not introduce fake loading states or labels that imply an AI model ran when it did not.
- Any sample records must be explicitly synthetic and must not be presented as observed crashes or verified road hazards.
- Keep uncertainty and human review visible wherever candidate events are represented.
- Do not add real CCTV/dashcam clips or identifiable road-user imagery to the repository.

## Before adding data or model code

Document the data source, authorisation, licence, consent/legal basis where applicable, collection context, retention plan, annotation process and known limitations. Use an approved dataset and document its terms. Never commit API keys, private URLs, credentials, private footage or personally identifiable data.

## Pull request checklist

- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
- [ ] Tested at desktop and narrow mobile widths.
- [ ] New user-facing claims are supported and appropriately qualified.
- [ ] Data/privacy implications and limitations are documented.
