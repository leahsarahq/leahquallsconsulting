import raw from "./meta/nov-2026.generated.json"
import { campaignForAdSet } from "./september-2026"
import { OCTOBER_KPI_DATA, type SpendAdjusted } from "./october-2026"
import type { AdData, Campaign, KPIData, OverviewAnalysis, TestArm, TestingContext, WeeklyFollows } from "./types"

// November 2026 — FULL MONTH (Nov 1–30). Computed from the Meta Ads Manager
// exports in data/meta/nov-2026/ (parsed by scripts/build-meta-data.mjs), using the
// same metric definitions as October. The Instagram Insights "Follows" export covers
// Nov 1–30. No age export was provided for November, so the 18–34 share is not shown.

interface Row {
  start: string
  name: string
  spend: number
  impressions: number
  clicks: number
  reach: number
  visits: number
  follows: number
}
const EXPORTS = raw as unknown as Record<"adsetDaily" | "adDaily", Row[]>

interface Totals {
  spend: number
  impressions: number
  clicks: number
  reach: number
  visits: number
  follows: number
}
const sum = (rows: Row[]): Totals =>
  rows.reduce(
    (t, r) => ({
      spend: t.spend + r.spend,
      impressions: t.impressions + r.impressions,
      clicks: t.clicks + r.clicks,
      reach: t.reach + r.reach,
      visits: t.visits + r.visits,
      follows: t.follows + r.follows,
    }),
    { spend: 0, impressions: 0, clicks: 0, reach: 0, visits: 0, follows: 0 },
  )
const round2 = (v: number) => Math.round(v * 100) / 100
const money = (v: number) => `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const money0 = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`
const int = (v: number) => Math.round(v).toLocaleString("en-US")
const pct1 = (v: number) => `${(v * 100).toFixed(1)}%`
const day = (iso: string) => Number(iso.slice(8, 10))
const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const cpf = (t: Totals) => (t.follows > 0 ? t.spend / t.follows : 0)
const vtf = (t: Totals) => (t.visits > 0 ? t.follows / t.visits : 0)

const DAYS = 30

// ── Campaign mapping ─────────────────────────────────────────────────────────
// The ads export has no ad set column; the Target traffic ad is the only non-follower ad.
const RETAILER_AD_NAMES = ["Basil Pesto Exclusive (Target) [Traffic]"]
const campaignForAd = (r: Row): Campaign => (RETAILER_AD_NAMES.includes(r.name) ? "Retailer Support" : "Engagement")

const engagementRows = EXPORTS.adsetDaily.filter((r) => campaignForAdSet(r.name) === "Engagement")
const engagement = sum(engagementRows)
const retailerRows = EXPORTS.adsetDaily.filter((r) => campaignForAdSet(r.name) === "Retailer Support")
const retailer = sum(retailerRows)
const all = sum(EXPORTS.adsetDaily)
const between = (rows: Row[], from: number, to: number) => sum(rows.filter((r) => day(r.start) >= from && day(r.start) <= to))

// ── Daily data ───────────────────────────────────────────────────────────────
const CAMPAIGN_KEY: Record<Campaign, string> = {
  Engagement: "Engagement Campaign",
  Awareness: "Awareness Campaign",
  "Retailer Support": "Retailer Support",
}
export const NOVEMBER_DAILY_DATA: Record<string, Record<string, { spend: number; follows: number }>> = {}
for (const r of EXPORTS.adsetDaily) {
  const d = (NOVEMBER_DAILY_DATA[r.start] ??= {})
  const cell = (d[CAMPAIGN_KEY[campaignForAdSet(r.name)]] ??= { spend: 0, follows: 0 })
  cell.spend = round2(cell.spend + r.spend)
  cell.follows += r.follows
}

// ── Instagram Insights daily follows (Nov 1–30) ──────────────────────────────
export const NOVEMBER_IG_DAILY_FOLLOWS = [
  61, 47, 61, 68, 74, 67, 66, 60, 50, 63, 78, 45, 63, 66, 54, 77, 61, 75, 61, 42,
  69, 49, 54, 52, 60, 46, 63, 49, 39, 24,
].map((follows, i) => ({ date: `2026-11-${String(i + 1).padStart(2, "0")}`, follows }))
const igTotal = NOVEMBER_IG_DAILY_FOLLOWS.reduce((s, d) => s + d.follows, 0)
const igBetween = (from: number, to: number) =>
  NOVEMBER_IG_DAILY_FOLLOWS.filter((d) => day(d.date) >= from && day(d.date) <= to).reduce((s, d) => s + d.follows, 0)
const organicFollows = igTotal - all.follows

// ── Ad-level data ────────────────────────────────────────────────────────────
interface AdAgg extends Totals {
  name: string
  campaign: Campaign
  first: string
  last: string
}
const adAggs: AdAgg[] = (() => {
  const map = new Map<string, AdAgg>()
  for (const r of EXPORTS.adDaily) {
    const campaign = campaignForAd(r)
    const key = `${campaign}|${r.name}`
    const a = map.get(key) ?? { name: r.name, campaign, first: "", last: "", ...sum([]) }
    Object.assign(a, sum([a as unknown as Row, r]))
    if (r.spend >= 1) {
      if (!a.first || r.start < a.first) a.first = r.start
      if (!a.last || r.start > a.last) a.last = r.start
    }
    map.set(key, a)
  }
  return [...map.values()].filter((a) => a.spend > 0 || a.impressions > 0)
})()

export const NOVEMBER_ADS_DATA: AdData[] = adAggs
  .map((a) => ({
    name: a.name,
    spend: round2(a.spend),
    impressions: a.impressions,
    clicks: a.clicks,
    follows: a.follows,
    cpf: a.follows > 0 ? round2(a.spend / a.follows) : null,
    ctr: a.impressions > 0 ? round2((a.clicks / a.impressions) * 100) : 0,
    campaign: a.campaign,
    pct18to34: null,
    pct45plus: null,
  }))
  .sort((a, b) => b.follows - a.follows || b.spend - a.spend)

// ── KPIs ─────────────────────────────────────────────────────────────────────
const engagementCPF = cpf(engagement)

export const NOVEMBER_KPI_DATA: KPIData = {
  totalSpend: Math.round(all.spend),
  followerGrowth: igTotal,
  paidFollows: all.follows,
  startFollowers: OCTOBER_KPI_DATA.endFollowers,
  endFollowers: OCTOBER_KPI_DATA.endFollowers + igTotal,
  blendedCPF: all.spend / igTotal,
  engagementCPF,
  totalReach: all.reach,
  totalImpressions: all.impressions,
  engagementCTR: round2((engagement.clicks / engagement.impressions) * 100),
  messagingContacts: 0,
  unfollows: 0,
  organicExportMissing: false,
  igInsightsMissing: false,
  reachNotDeduplicated: true,
  weeklyTotalsApproximate: true,
}

export const NOVEMBER_CAMPAIGN_TOTALS: Record<Campaign, { spend: number; impressions: number }> = {
  Engagement: { spend: engagement.spend, impressions: engagement.impressions },
  Awareness: { spend: 0, impressions: 0 },
  "Retailer Support": { spend: retailer.spend, impressions: retailer.impressions },
}

export const NOVEMBER_SPEND_BY_CAMPAIGN = [
  { name: "Engagement", value: Math.round(engagement.spend), color: "#D93732" },
  { name: "Retailer Support", value: Math.round(retailer.spend), color: "#E8853A" },
]

// ── Spend-adjusted view vs October ───────────────────────────────────────────
const OCT = {
  per100: 39,
  cpf: 2.5,
  daily: 164,
  perDay: 64,
  total: 1980,
  fromAds: 1390,
  notFromAds: 590,
  nonAdShare: 0.3,
}
const per100 = (igTotal / all.spend) * 100
const perDay = igTotal / DAYS

export const NOVEMBER_SPEND_ADJUSTED: SpendAdjusted = {
  title: "November vs. October, adjusted for spend",
  summary: "Ads brought in more follows than October on less total spend. Total follows fell because October had the giveaway.",
  groups: [
    {
      label: "Efficiency",
      tiles: [
        { label: "Follows per $100", current: int(per100), prior: int(OCT.per100), better: per100 > OCT.per100, note: "all follows ÷ all ad spend; no giveaway in November" },
        { label: "Engagement CPF", current: money(engagementCPF), prior: money(OCT.cpf), better: engagementCPF < OCT.cpf, note: "ad-attributed follows only" },
        { label: "Daily ad spend", current: money0(all.spend / DAYS), prior: money0(OCT.daily), better: false, note: `${money0(all.spend)} total, Nov 1–30` },
        { label: "Follows per day", current: int(perDay), prior: int(OCT.perDay), better: perDay > OCT.perDay, note: "Instagram Insights, all sources" },
      ],
    },
    {
      label: "Where follows came from",
      tiles: [
        { label: "Total follows", current: int(igTotal), prior: int(OCT.total), better: igTotal > OCT.total, note: "Instagram Insights, all sources" },
        { label: "From ads", current: int(all.follows), prior: int(OCT.fromAds), better: all.follows > OCT.fromAds, note: "attributed in Ads Manager" },
        { label: "Not from ads", current: int(organicFollows), prior: int(OCT.notFromAds), better: false, note: "October included the Oct 17–19 giveaway" },
        { label: "Non-ad share", current: `${Math.round((organicFollows / igTotal) * 100)}%`, prior: `${Math.round(OCT.nonAdShare * 100)}%`, better: false, note: "no giveaway or promo in November" },
      ],
    },
  ],
  footnote: `Impressions: ${Math.round(all.impressions / 1000)}K vs. 346K. More of the budget went to follower growth.`,
  footnoteTip: `Retailer Support ran Nov 1–10 only (${money0(retailer.spend)}). Engagement CTR was ${pct1(engagement.clicks / engagement.impressions)} vs. 4.9%.`,
}

// ── Weekly ───────────────────────────────────────────────────────────────────
const WEEKS = [
  { label: "Nov 1–7", from: 1, to: 7 },
  { label: "Nov 8–14", from: 8, to: 14 },
  { label: "Nov 15–21", from: 15, to: 21 },
  { label: "Nov 22–28", from: 22, to: 28 },
  { label: "Nov 29–30", from: 29, to: 30 },
]
const engagementWeeks = WEEKS.map((w) => ({ ...w, t: between(engagementRows, w.from, w.to) }))

export const NOVEMBER_WEEKLY_FOLLOWS: WeeklyFollows[] = engagementWeeks.map((w) => ({
  week: w.label,
  paid: w.t.follows,
  total: igBetween(w.from, w.to),
}))

// ── Ad set comparison ────────────────────────────────────────────────────────
const adSetNames = [...new Set(engagementRows.map((r) => r.name))]
const adSetTotals = (name: string) => sum(engagementRows.filter((r) => r.name === name))
const toArm = (name: string, note: string): TestArm => {
  const t = adSetTotals(name)
  return {
    name,
    note,
    spend: round2(t.spend),
    impressions: t.impressions,
    clicks: t.clicks,
    follows: t.follows,
    profileVisits: t.visits,
    cpf: t.follows > 0 ? round2(t.spend / t.follows) : null,
    ctr: t.impressions > 0 ? round2((t.clicks / t.impressions) * 100) : 0,
    followRate: t.visits > 0 ? round2((t.follows / t.visits) * 100) : 0,
    cpc: t.clicks > 0 ? round2(t.spend / t.clicks) : 0,
  }
}
const findSet = (s: string) => adSetNames.find((n) => n.includes(s)) ?? adSetNames[0]
const YOUNG_AD_SET = findSet("18-34")
const RECIPES_AD_SET = findSet("Recipes")
const BROAD_AD_SET = findSet("Broad")
const LOOKALIKE_AD_SET = findSet("Lookalike")
const young = adSetTotals(YOUNG_AD_SET)
const recipes = adSetTotals(RECIPES_AD_SET)
const broad = adSetTotals(BROAD_AD_SET)
const lookalike = adSetTotals(LOOKALIKE_AD_SET)
const lastDay = (name: string) => Math.max(...engagementRows.filter((r) => r.name === name && r.spend > 0).map((r) => day(r.start)))

const ad = (name: string) => adAggs.find((a) => a.campaign === "Engagement" && a.name === name)
const ran = (a: AdAgg | undefined) =>
  !a ? "—" : a.first === a.last ? fmtDate(a.first) : `${fmtDate(a.first)}–${day(a.last)}`

const engagementAds = adAggs.filter((a) => a.campaign === "Engagement").sort((a, b) => b.follows - a.follows)
const topAd = engagementAds[0]
const freezer = ad("Freezer Thief")
const sizzle = ad("Sizzle Reel")
const founders = ad("Founders Office")

export const NOVEMBER_TESTING: TestingContext = {
  featured: {
    name: "Strict 18–34 audience vs. broad audiences",
    dateRange: "Nov 1–30, 2026",
    hypothesis:
      "Locking the 18–34 ad set to ages 18–34 adds younger followers at a cost per follow close to the broad audiences.",
    kpiFocus: "Cost per follow and visit-to-follow rate, judged per ad set",
    arms: [
      toArm(YOUNG_AD_SET, "Strictly ages 18–34 (new in November)"),
      toArm(RECIPES_AD_SET, "Ages 24–64, recipe and cooking interests"),
      toArm(BROAD_AD_SET, "Broad, Instagram only; creative test from Nov 4"),
    ],
    verdict: {
      bullets: [
        { lead: `Recipes & Cooking: ${money(cpf(recipes))} per follow`, text: `, ${pct1(vtf(recipes))} visit-to-follow and most follows (${int(recipes.follows)})` },
        { lead: `Broad: ${money(cpf(broad))} per follow`, text: ` on ${int(broad.follows)} follows` },
        { lead: `Strict 18–34: ${money(cpf(young))}`, text: `, up from $2.05 in October; paused after Nov ${lastDay(YOUNG_AD_SET)}` },
        { lead: `Lookalike retired Nov ${lastDay(LOOKALIKE_AD_SET)}`, text: ` after ${money(cpf(lookalike))} per follow` },
      ],
    },
    verdictHighlight: {
      label: "Strict 18–34 CPF",
      value: money(cpf(young)),
      note: `${pct1(vtf(young))} visit-to-follow; removing older ages made it cost more`,
    },
  },
  notes: [
    freezer && {
      title: "Freezer Thief",
      dateRange: ran(freezer),
      spend: round2(freezer.spend),
      status: "Paused",
      detail: {
        bullets: [
          { lead: `${int(freezer.visits)} profile visits, ${int(freezer.follows)} follow`, text: "" },
          { lead: `${pct1(freezer.clicks / freezer.impressions)} CTR:`, text: " clicks without follows" },
        ],
      },
    },
    sizzle && {
      title: "Sizzle Reel",
      dateRange: ran(sizzle),
      spend: round2(sizzle.spend),
      status: "Live",
      detail: {
        bullets: [
          { lead: `${int(sizzle.follows)} follows`, text: ` at ${money(sizzle.spend / sizzle.follows)} each` },
          { lead: `${pct1(vtf(sizzle))} visit-to-follow`, text: ", below the 20% goal" },
        ],
      },
    },
    founders && {
      title: "Founders Office",
      dateRange: ran(founders),
      spend: round2(founders.spend),
      status: "Paused",
      detail: {
        bullets: [
          { lead: `${int(founders.follows)} follows`, text: ` at ${money(founders.spend / founders.follows)} each` },
          { lead: `${pct1(vtf(founders))} visit-to-follow`, text: ", paused after a week" },
        ],
      },
    },
  ].filter((n): n is NonNullable<typeof n> => !!n),
}

// ── Overview narrative ───────────────────────────────────────────────────────
const early = between(engagementRows, 1, 21)
const late = between(engagementRows, 22, 30)
const bestWeek = engagementWeeks.slice(0, 4).reduce((b, w) => (cpf(w.t) < cpf(b.t) ? w : b))

export const NOVEMBER_OVERVIEW_ANALYSIS: OverviewAnalysis = {
  executiveSummary: {
    takeaway: `More follows from ads than October, at a higher cost: ${money(engagementCPF)} vs. $2.50.`,
    bullets: [
      { lead: `${int(all.follows)} follows from ads`, text: ` (+${Math.round((all.follows / OCT.fromAds - 1) * 100)}% vs. October); ${int(igTotal)} total including organic` },
      { lead: `Recipes & Cooking: ${money(cpf(recipes))} per follow`, text: `, ${pct1(vtf(recipes))} visit-to-follow; hit both targets` },
      { lead: `Strict 18–34: ${money(cpf(young))} per follow`, text: `, ${pct1(vtf(young))} visit-to-follow; paused after Nov ${lastDay(YOUNG_AD_SET)}` },
      freezer
        ? { lead: `"Freezer Thief" (Nov 28–30):`, text: ` ${int(freezer.visits)} profile visits, ${int(freezer.follows)} follow` }
        : { lead: "", text: "" },
    ].filter((b) => b.lead),
    note: `~${int(organicFollows)} follows came without a direct ad click (October had the giveaway); best week was ${bestWeek.label} (${money(cpf(bestWeek.t))}).`,
  },
  campaignObjectives: [
    {
      name: "Instagram Engagement Campaign",
      objective: "Follower growth",
      judgeOn: "Cost per follow, visit-to-follow rate",
      stat: `${money(engagement.spend)} spend · ${int(engagement.follows)} follows · ${money(engagementCPF)} CPF · ${pct1(vtf(engagement))} visit-to-follow across ${adSetNames.length} ad sets.`,
    },
    {
      name: "Retailer Support (Traffic)",
      objective: "Target retail support (Nov 1–10)",
      judgeOn: "CTR and cost per click",
      stat: `${money(retailer.spend)} spend · ${int(retailer.clicks)} link clicks · ${money(retailer.spend / retailer.clicks)} CPC · ${pct1(retailer.clicks / retailer.impressions)} CTR.`,
    },
  ],
  weeklyChartNote: "Nov 29–30 is a two-day week.",
  deepDive: {
    title: "Follower Growth Deep Dive — Engagement campaign",
    lead: {
      takeaway: "Cost rose in the last nine days, not across the month.",
      bullets: [
        { lead: `Nov 1–21: ${money(cpf(early))} per follow`, text: ", close to October" },
        { lead: `Nov 22–30: ${money(cpf(late))}`, text: ", Thanksgiving week plus the Freezer Thief test" },
      ],
    },
    weekly: engagementWeeks.map((w) => ({
      week: w.label,
      spend: money0(w.t.spend),
      follows: int(w.t.follows),
      costPerFollow: w.t.follows > 0 ? money(cpf(w.t)) : "—",
      profileVisits: int(w.t.visits),
      visitToFollow: w.t.visits > 0 ? pct1(vtf(w.t)) : "—",
    })),
    creative: engagementAds
      .filter((a) => a.follows > 0)
      .slice(0, 6)
      .map((a) => ({
        ad: a.name,
        ran: ran(a),
        profileVisits: int(a.visits),
        follows: int(a.follows),
        visitToFollow: a.visits > 0 ? pct1(vtf(a)) : "—",
      })),
    caption: {
      takeaway: `"${topAd.name}" is still the workhorse: ${pct1(vtf(topAd))} of profile visitors followed.`,
      note: "None of the new test ads beat it; Freezer Thief drew clicks but almost no follows.",
    },
  },
}
