# Demo data dictionary

All records in `src/data/demo.ts` are synthetic and created to demonstrate the UI. They are not surveyed locations, measured conflicts, or validated safety findings.

## Road segment (`RoadSegment`)

| Field | Meaning in the demo | Production note |
| --- | --- | --- |
| `id` | Synthetic stable identifier | Use a documented identifier scheme tied to an approved segment geometry. |
| `name`, `corridor`, `area` | Illustrative segment names and context | Avoid personal or sensitive data in labels. |
| `priority` | UI priority label: High, Elevated, Moderate | Define thresholds using validated evidence and stakeholder agreement. |
| `status` | Demonstration workflow status | Use an auditable set of review / field action states. |
| `score` | Arbitrary demonstration index from 0–100 | Not a probability, calibrated risk score or model output. |
| `observations` | Arbitrary synthetic count | A production count needs exposure, collection coverage and duplicate handling. |
| `lastSeen` | Synthetic timestamp display | Store machine-readable timestamps with time-zone and provenance. |
| `indicators` | Sample evidence signal labels | Define annotation guidance and record uncertainty. |
| `rationale`, `action` | Explanatory UI text | Separate model evidence from reviewer judgement and engineering decisions. |
| `trend` | Small synthetic sparkline series | Use consistent periods and aggregation definitions in production. |

## Review event (`ReviewEvent`)

| Field | Meaning in the demo | Production note |
| --- | --- | --- |
| `id` | Synthetic event identifier | Keep traceable provenance to the source recording and time window. |
| `segmentId` | Linked synthetic segment | Validate the segment mapping. |
| `location`, `time` | Display-only text | Use a defined spatial reference and timestamp standard. |
| `label` | Candidate event type | Keep candidate labels separate from reviewer-confirmed classifications. |
| `confidence` | Illustrative confidence fraction | Only show model confidence in production if calibrated and clearly defined. |
| `status` | Pending review / reviewed / needs context | Record reviewer, timestamp, rationale and version in an auditable store. |
| `note` | Sample reviewer note | Avoid storing unnecessary personal data. |

## Handling

Do not replace the synthetic examples with private CCTV/dashcam footage or personal information in Git. Real media should be stored in an authorised, access-controlled system with retention, deletion and access policies.
