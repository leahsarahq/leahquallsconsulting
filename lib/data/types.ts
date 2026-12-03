export const CAMPAIGNS = ["Engagement", "Awareness", "Retailer Support"] as const
export type Campaign = (typeof CAMPAIGNS)[number]

export interface KPIData {
  totalSpend: number
  followerGrowth: number
  followerGrowthExclGiveaway?: number
  giveawayFollows?: number
  startFollowers: number
  endFollowers: number
  blendedCPF: number
  // CPF using only the Engagement campaign spend ÷ its follows (the campaign
  // actually built to drive follows). Excludes Awareness/Retailer spend.
  engagementCPF: number
  totalReach: number
  paidFollows: number
  totalImpressions: number
  engagementCTR: number
  messagingContacts: number
  unfollows: number
  // True when no IG Insights "Follows" export was provided for the month, so
  // `followerGrowth` is an ad-attributed FLOOR (organic lift not counted) and
  // `blendedCPF` is therefore inflated. Overview demotes blended CPF and hides
  // the unattributed "Awareness lift" figure when this is set.
  organicExportMissing?: boolean
  // True when weekly total follows are estimated from the IG Insights daily chart.
  weeklyTotalsApproximate?: boolean
  // True when the IG Insights "Instagram follows" export hasn't been imported for
  // the month at all. Total follows, Awareness lift and Blended CPF render as "—".
  igInsightsMissing?: boolean
  // True when totalReach is a sum of daily ad set reach rather than a deduplicated figure.
  reachNotDeduplicated?: boolean
}

export interface AdData {
  name: string
  spend: number
  impressions: number
  clicks: number
  follows: number
  cpf: number | null
  ctr: number
  campaign: Campaign
  // Share of the ad's follows by age (Jul–Sep ads-by-Age export). Only set for
  // months with an age export; null when the ad has no follows in that export.
  pct18to34?: number | null
  pct45plus?: number | null
}

export interface SpendByCampaign {
  name: string
  value: number
  color: string
}

export interface WeeklyFollows {
  week: string
  paid: number
  total: number | null
  note?: string
}

// Daily follower growth from IG Insights (organic + paid combined).
export interface IgDailyFollow {
  date: string
  follows: number
}

// Audience demographics from IG Insights.
export interface AudienceDemographics {
  // Date the snapshot covers, e.g. "Jun 1–22, 2026".
  asOf: string
  topCountries: { name: string; pct: number }[]
  ageGender: { range: string; women: number; men: number }[]
  topCities: { name: string; pct: number }[]
}

export interface AudienceTestResult {
  name: string
  dateRange: string
  audience: string
  size: string
  spend: number
  impressions: number
  reach: number
  clicks: number
  cpm: number
  ctr: number
  cpc: number
  winningCreative: string
  winningCreativeCtr: number
  winningCreativeCpc?: number
  status: "complete" | "in-progress"
}

export interface AudienceTest {
  baseline: {
    name: string
    cpm: number
    description: string
  }
  tests: AudienceTestResult[]
  winner: string
  winnerReason: string
}

// A single arm of a head-to-head test (challenger vs. control).
export interface TestArm {
  name: string
  note: string
  spend: number
  impressions: number
  clicks: number
  follows: number
  profileVisits: number
  cpf: number | null
  ctr: number // link click-through rate (clicks ÷ impressions)
  followRate: number // IG follow rate (follows ÷ profile visits) — distinct from CTR
  cpc: number
}

// Scannable copy: an optional one-line takeaway, short bullets that lead with
// a bold number or phrase, and an optional one-line gray note with a tooltip.
export interface Brief {
  takeaway?: string
  // Render the takeaway as a bold line without the "Takeaway:" label.
  takeawayBold?: boolean
  // `gain` renders in green right after the lead, for a positive change.
  bullets?: { lead: string; gain?: string; text?: string }[]
  note?: string
  tip?: string
}
export type RichText = string | Brief

// Testing context for a month: one featured head-to-head test plus shorter
// context notes explaining short-lived / carryover / promo test runs.
export interface TestingContext {
  featured: {
    name: string
    dateRange: string
    hypothesis: string
    kpiFocus: string
    // Two-arm tests use challenger/control. Multi-arm tests (3+) provide `arms`
    // instead, ordered as they should appear left-to-right in the comparison.
    challenger?: TestArm
    control?: TestArm
    arms?: TestArm[]
    verdict: RichText
    verdictHighlight?: { label: string; value: string; note: string }
  }
  notes: {
    title: string
    dateRange: string
    spend: number
    status: string
  detail: RichText
  }[]
  ageShift?: AgeShift
  }

  // Month-by-month age mix of paid follows, used to judge an age-targeting goal.
  export interface AgeShift {
  goal: string
  goalMet?: string
  months: {
  month: string
  young: number
  mid: number
  older: number
  youngSpend: number
  totalSpend: number
  }[]
  callout: { label: string; youngFollows: number; totalFollows: number; youngSpend: number; totalSpend: number; detail?: string }
  read: RichText
  }

// A per-month narrative analysis block for the Overview tab. When present it
// replaces the generic benchmark framing with the real, campaign-specific read:
// an executive summary, per-objective judging, month-over-month change, a
// follower-growth deep dive, and recommendations. Only months that provide this
// (currently August) render these sections; other months are unaffected.
export interface OverviewAnalysis {
  executiveSummary: RichText
  campaignObjectives: {
    name: string
    objective: string
    judgeOn: string
    stat: string
  }[]
  // One-line gray note shown under the "Follower growth by week" chart.
  weeklyChartNote?: string
  monthChange?: {
    priorLabel: string
    currentLabel: string
    rows: {
      metric: string
      prior: string
      current: string
      change: string
      // "bad" | "good" | "neutral" — controls the change badge color.
      dir: "bad" | "good" | "neutral"
    }[]
    explanation: RichText
    caveat?: string
    caveatTip?: string
  }
  deepDive: {
    title: string
    // Optional takeaway + bullets shown directly under the section header.
    lead?: RichText
    weekly: {
      week: string
      spend: string
      follows: string
      costPerFollow: string
      profileVisits: string
      visitToFollow: string
    }[]
    creative: {
      ad: string
      ran: string
      profileVisits: string
      follows: string
      visitToFollow: string
    }[]
    caption: RichText
  }
}

// Q1 2026 baseline (no paid ads) - for comparison
export const Q1_BASELINE = {
  january: { follows: 350, messagingContacts: 180 },
  february: { follows: 350, messagingContacts: 180 },
  march: { follows: 331, messagingContacts: 155 },
  avgMonthlyFollows: 341, // Jan-Mar average with no ads
}
