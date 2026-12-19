export type SegmentStatus = 'Needs review' | 'Field check' | 'Monitoring' | 'Verified';
export type Priority = 'High' | 'Elevated' | 'Moderate';

export interface RoadSegment {
  id: string;
  name: string;
  corridor: string;
  area: string;
  priority: Priority;
  status: SegmentStatus;
  score: number;
  observations: number;
  lastSeen: string;
  indicators: string[];
  rationale: string;
  action: string;
  trend: number[];
}

// Fully synthetic sample records for interface demonstration. These do not describe surveyed roads.
export const segments: RoadSegment[] = [
  {
    id: 'NM-024', name: 'Village approach — East', corridor: 'Rural connector · Demo corridor A', area: 'Village approach', priority: 'High', status: 'Needs review', score: 86, observations: 18, lastSeen: 'Today, 09:42',
    indicators: ['Frequent close-following', 'Limited shoulder', 'Mixed road-user activity'],
    rationale: 'Several synthetic observations cluster around the same approach area. Sightline, traffic mix and speed context should be checked in the field before any intervention is selected.',
    action: 'Review clip evidence, validate the segment boundary, and request a field inspection.', trend: [32, 38, 35, 50, 48, 64, 59, 86],
  },
  {
    id: 'NM-017', name: 'Uncontrolled junction — North', corridor: 'Highway service road · Demo corridor B', area: 'Uncontrolled junction', priority: 'High', status: 'Field check', score: 79, observations: 14, lastSeen: 'Today, 08:16',
    indicators: ['Crossing conflict candidates', 'Occluded approach', 'Uneven traffic flow'],
    rationale: 'Candidate interactions and an obscured approach are present in the synthetic record. A reviewer should confirm visibility and the actual movement paths.',
    action: 'Verify approach visibility and junction layout with a site visit.', trend: [42, 47, 51, 45, 62, 68, 66, 79],
  },
  {
    id: 'NM-031', name: 'Market access — South', corridor: 'Rural highway edge · Demo corridor C', area: 'Market access', priority: 'Elevated', status: 'Needs review', score: 68, observations: 11, lastSeen: 'Yesterday, 17:28',
    indicators: ['Pedestrian activity near carriageway', 'Variable traffic mix'],
    rationale: 'The synthetic evidence queue contains repeated road-user interactions near an access point. The score is a demo prioritisation index, not a calibrated probability.',
    action: 'Review the relevant time window and consult local road users before prioritising options.', trend: [27, 31, 40, 37, 49, 54, 57, 68],
  },
  {
    id: 'NM-009', name: 'Bridge transition — West', corridor: 'District road · Demo corridor D', area: 'Bridge transition', priority: 'Moderate', status: 'Monitoring', score: 46, observations: 7, lastSeen: 'Yesterday, 14:05',
    indicators: ['Narrow usable shoulder', 'Transition geometry'],
    rationale: 'A smaller number of synthetic observations has been attached to this transition. Continue monitoring only after confirming the collection coverage is sufficient.',
    action: 'Check collection coverage and retain for the next review cycle.', trend: [23, 25, 28, 24, 36, 33, 40, 46],
  },
  {
    id: 'NM-028', name: 'Bus stop approach — Central', corridor: 'Village connector · Demo corridor E', area: 'Bus stop approach', priority: 'Elevated', status: 'Verified', score: 62, observations: 9, lastSeen: '18 Dec, 11:20',
    indicators: ['Stopping activity', 'Pedestrian crossing movement'],
    rationale: 'In the demo workflow, a reviewer has completed an initial desk check. Verification here means a human review state in the sample UI, not a real-world safety certification.',
    action: 'Document any field observations and reassess after an intervention, if one is approved.', trend: [35, 34, 41, 43, 48, 53, 58, 62],
  },
];

export interface ReviewEvent {
  id: string;
  segmentId: string;
  location: string;
  time: string;
  label: string;
  confidence: number;
  status: 'Pending review' | 'Reviewed' | 'Needs context';
  note: string;
}

// Synthetic candidate events used to demonstrate the review interface only.
export const reviewEvents: ReviewEvent[] = [
  { id: 'EV-118', segmentId: 'NM-024', location: 'Village approach — East', time: '09:42:18', label: 'Close interaction candidate', confidence: 0.82, status: 'Pending review', note: 'Confirm trajectories and whether the apparent conflict is genuine.' },
  { id: 'EV-114', segmentId: 'NM-017', location: 'Uncontrolled junction — North', time: '08:16:04', label: 'Crossing interaction candidate', confidence: 0.76, status: 'Needs context', note: 'Approach is partly occluded in the sample frame; additional context is required.' },
  { id: 'EV-109', segmentId: 'NM-031', location: 'Market access — South', time: '17:28:51', label: 'Road-user proximity candidate', confidence: 0.71, status: 'Pending review', note: 'Check road-user classification and the event before/after this time window.' },
  { id: 'EV-097', segmentId: 'NM-028', location: 'Bus stop approach — Central', time: '11:20:12', label: 'Stopping / crossing interaction', confidence: 0.88, status: 'Reviewed', note: 'Desk review recorded for the demo. No intervention recommendation is implied.' },
];

export const weeklyTrend = [
  { day: 'Mon', conflicts: 12, observations: 36 },
  { day: 'Tue', conflicts: 18, observations: 44 },
  { day: 'Wed', conflicts: 15, observations: 42 },
  { day: 'Thu', conflicts: 24, observations: 58 },
  { day: 'Fri', conflicts: 21, observations: 63 },
  { day: 'Sat', conflicts: 29, observations: 74 },
  { day: 'Sun', conflicts: 25, observations: 68 },
];
