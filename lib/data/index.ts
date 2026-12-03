import type { MonthKey } from "../month-context"
import { APRIL_DAILY_DATA, APRIL_ADS_DATA, APRIL_KPI_DATA, APRIL_SPEND_BY_CAMPAIGN, APRIL_WEEKLY_FOLLOWS } from "./april-2026"
import { MAY_DAILY_DATA, MAY_ADS_DATA, MAY_KPI_DATA, MAY_SPEND_BY_CAMPAIGN, MAY_WEEKLY_FOLLOWS, MAY_AUDIENCE_TEST } from "./may-2026"
import {
  JUNE_DAILY_DATA,
  JUNE_ADS_DATA,
  JUNE_KPI_DATA,
  JUNE_SPEND_BY_CAMPAIGN,
  JUNE_WEEKLY_FOLLOWS,
  JUNE_IG_DAILY_FOLLOWS,
  JUNE_DEMOGRAPHICS,
  JUNE_TESTING,
} from "./june-2026"
import {
  JULY_DAILY_DATA,
  JULY_ADS_DATA,
  JULY_KPI_DATA,
  JULY_SPEND_BY_CAMPAIGN,
  JULY_WEEKLY_FOLLOWS,
  JULY_DEMOGRAPHICS,
  JULY_TESTING,
} from "./july-2026"
import {
  AUGUST_DAILY_DATA,
  AUGUST_ADS_DATA,
  AUGUST_KPI_DATA,
  AUGUST_SPEND_BY_CAMPAIGN,
  AUGUST_WEEKLY_FOLLOWS,
  AUGUST_TESTING,
  AUGUST_OVERVIEW_ANALYSIS,
} from "./august-2026"
import {
  SEPTEMBER_DAILY_DATA,
  SEPTEMBER_ADS_DATA,
  SEPTEMBER_KPI_DATA,
  SEPTEMBER_SPEND_BY_CAMPAIGN,
  SEPTEMBER_WEEKLY_FOLLOWS,
  SEPTEMBER_OVERVIEW_ANALYSIS,
  SEPTEMBER_MISSING_DATES,
  SEPTEMBER_PLATFORM_SPLIT,
  SEPTEMBER_AUDIENCE_AGE,
  SEPTEMBER_AGE_TREND,
  SEPTEMBER_QA,
  FOLLOWER_QUALITY_INPUTS,
  OCTOBER_PLAN,
  SEPTEMBER_CAMPAIGN_TOTALS,
} from "./september-2026"
import {
  OCTOBER_DAILY_DATA,
  OCTOBER_ADS_DATA,
  OCTOBER_KPI_DATA,
  OCTOBER_SPEND_BY_CAMPAIGN,
  OCTOBER_WEEKLY_FOLLOWS,
  OCTOBER_OVERVIEW_ANALYSIS,
  OCTOBER_TESTING,
  OCTOBER_IG_DAILY_FOLLOWS,
  OCTOBER_CAMPAIGN_TOTALS,
} from "./october-2026"
import {
  NOVEMBER_DAILY_DATA,
  NOVEMBER_ADS_DATA,
  NOVEMBER_KPI_DATA,
  NOVEMBER_SPEND_BY_CAMPAIGN,
  NOVEMBER_WEEKLY_FOLLOWS,
  NOVEMBER_OVERVIEW_ANALYSIS,
  NOVEMBER_TESTING,
  NOVEMBER_IG_DAILY_FOLLOWS,
  NOVEMBER_CAMPAIGN_TOTALS,
} from "./november-2026"
import type { IgDailyFollow, AudienceDemographics, OverviewAnalysis, TestingContext, AdData } from "./types"
import type { DailyData } from "./progress"
export { Q1_BASELINE, CAMPAIGNS } from "./types"
export type { Campaign, KPIData, AdData, SpendByCampaign, WeeklyFollows, IgDailyFollow, AudienceDemographics, OverviewAnalysis, TestingContext } from "./types"

const fmtShortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

// September-only sections (platform split, age/quality insights, October plan).
// Other months get nulls so the shared tabs render exactly as before.
function getMonthExtras(month: MonthKey) {
  if (month === "sep-2026") {
    return {
      dataFootnote:
        SEPTEMBER_MISSING_DATES.length > 0
          ? `No rows for ${SEPTEMBER_MISSING_DATES.map(fmtShortDate).join(", ")} in the daily Meta exports.`
          : null,
      platformSplit: SEPTEMBER_PLATFORM_SPLIT as typeof SEPTEMBER_PLATFORM_SPLIT | null,
      audienceInsights: {
        age: SEPTEMBER_AUDIENCE_AGE,
        ageTrend: SEPTEMBER_AGE_TREND,
        qa: SEPTEMBER_QA,
        followerQuality: FOLLOWER_QUALITY_INPUTS,
      } as {
        age: typeof SEPTEMBER_AUDIENCE_AGE
        ageTrend: typeof SEPTEMBER_AGE_TREND
        qa: typeof SEPTEMBER_QA
        followerQuality: typeof FOLLOWER_QUALITY_INPUTS
      } | null,
      octoberPlan: OCTOBER_PLAN as typeof OCTOBER_PLAN | null,
      campaignTotals: SEPTEMBER_CAMPAIGN_TOTALS as typeof SEPTEMBER_CAMPAIGN_TOTALS | null,
    }
  }
  if (month === "oct-2026") {
    return {
      dataFootnote: "Full month of ad data and Instagram Insights follows (Oct 1–31)." as string | null,
      platformSplit: null as typeof SEPTEMBER_PLATFORM_SPLIT | null,
      audienceInsights: null,
      octoberPlan: null as typeof OCTOBER_PLAN | null,
      campaignTotals: OCTOBER_CAMPAIGN_TOTALS as typeof SEPTEMBER_CAMPAIGN_TOTALS | null,
    }
  }
  if (month === "nov-2026") {
    return {
      dataFootnote: "Full month of ad data and Instagram Insights follows (Nov 1–30). No age export for November." as string | null,
      platformSplit: null as typeof SEPTEMBER_PLATFORM_SPLIT | null,
      audienceInsights: null,
      octoberPlan: null as typeof OCTOBER_PLAN | null,
      campaignTotals: NOVEMBER_CAMPAIGN_TOTALS as typeof SEPTEMBER_CAMPAIGN_TOTALS | null,
    }
  }
  return {
    dataFootnote: null as string | null,
    platformSplit: null as typeof SEPTEMBER_PLATFORM_SPLIT | null,
    audienceInsights: null,
    octoberPlan: null as typeof OCTOBER_PLAN | null,
    campaignTotals: null as typeof SEPTEMBER_CAMPAIGN_TOTALS | null,
  }
}

export function getDataForMonth(month: MonthKey) {
  return { ...getBaseData(month), ...getMonthExtras(month) }
}

function getBaseData(month: MonthKey) {
  switch (month) {
    case "apr-2026":
      return {
        dailyData: APRIL_DAILY_DATA,
        adsData: APRIL_ADS_DATA,
        kpiData: APRIL_KPI_DATA,
        spendByCampaign: APRIL_SPEND_BY_CAMPAIGN,
        weeklyFollows: APRIL_WEEKLY_FOLLOWS,
        previousMonth: null,
        priorMonthsDaily: [] as DailyData[],
        audienceTest: null,
        testing: null as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: null as OverviewAnalysis | null,
      }
    case "may-2026":
      return {
        dailyData: MAY_DAILY_DATA,
        adsData: MAY_ADS_DATA,
        kpiData: MAY_KPI_DATA,
        spendByCampaign: MAY_SPEND_BY_CAMPAIGN,
        weeklyFollows: MAY_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: APRIL_KPI_DATA,
          label: "April",
          dailyData: APRIL_DAILY_DATA,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA] as DailyData[],
        audienceTest: MAY_AUDIENCE_TEST,
        testing: null as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: null as OverviewAnalysis | null,
      }
    case "jun-2026":
      return {
        dailyData: JUNE_DAILY_DATA,
        adsData: JUNE_ADS_DATA,
        kpiData: JUNE_KPI_DATA,
        spendByCampaign: JUNE_SPEND_BY_CAMPAIGN,
        weeklyFollows: JUNE_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: MAY_KPI_DATA,
          label: "May",
          dailyData: MAY_DAILY_DATA,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: JUNE_TESTING as TestingContext | null,
        igDailyFollows: JUNE_IG_DAILY_FOLLOWS as IgDailyFollow[] | null,
        demographics: JUNE_DEMOGRAPHICS as AudienceDemographics | null,
        overviewAnalysis: null as OverviewAnalysis | null,
      }
    case "jul-2026":
      return {
        dailyData: JULY_DAILY_DATA,
        adsData: JULY_ADS_DATA,
        kpiData: JULY_KPI_DATA,
        spendByCampaign: JULY_SPEND_BY_CAMPAIGN,
        weeklyFollows: JULY_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: JUNE_KPI_DATA,
          label: "June",
          dailyData: JUNE_DAILY_DATA,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA, JUNE_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: JULY_TESTING as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: JULY_DEMOGRAPHICS as AudienceDemographics | null,
        overviewAnalysis: null as OverviewAnalysis | null,
      }
    case "aug-2026":
      return {
        dailyData: AUGUST_DAILY_DATA,
        adsData: AUGUST_ADS_DATA,
        kpiData: AUGUST_KPI_DATA,
        spendByCampaign: AUGUST_SPEND_BY_CAMPAIGN,
        weeklyFollows: AUGUST_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: JULY_KPI_DATA,
          label: "July",
          dailyData: JULY_DAILY_DATA,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA, JUNE_DAILY_DATA, JULY_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: AUGUST_TESTING as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: AUGUST_OVERVIEW_ANALYSIS as OverviewAnalysis | null,
      }
    case "sep-2026":
      return {
        dailyData: SEPTEMBER_DAILY_DATA as DailyData,
        adsData: SEPTEMBER_ADS_DATA,
        kpiData: SEPTEMBER_KPI_DATA,
        spendByCampaign: SEPTEMBER_SPEND_BY_CAMPAIGN,
        weeklyFollows: SEPTEMBER_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: AUGUST_KPI_DATA,
          label: "August",
          dailyData: AUGUST_DAILY_DATA,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA, JUNE_DAILY_DATA, JULY_DAILY_DATA, AUGUST_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: null as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: SEPTEMBER_OVERVIEW_ANALYSIS as OverviewAnalysis | null,
      }
    case "oct-2026":
      return {
        dailyData: OCTOBER_DAILY_DATA as DailyData,
        adsData: OCTOBER_ADS_DATA,
        kpiData: OCTOBER_KPI_DATA,
        spendByCampaign: OCTOBER_SPEND_BY_CAMPAIGN,
        weeklyFollows: OCTOBER_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: SEPTEMBER_KPI_DATA,
          label: "September",
          dailyData: SEPTEMBER_DAILY_DATA as DailyData,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA, JUNE_DAILY_DATA, JULY_DAILY_DATA, AUGUST_DAILY_DATA, SEPTEMBER_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: OCTOBER_TESTING as TestingContext | null,
        igDailyFollows: OCTOBER_IG_DAILY_FOLLOWS as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: OCTOBER_OVERVIEW_ANALYSIS as OverviewAnalysis | null,
      }
    case "nov-2026":
      return {
        dailyData: NOVEMBER_DAILY_DATA as DailyData,
        adsData: NOVEMBER_ADS_DATA,
        kpiData: NOVEMBER_KPI_DATA,
        spendByCampaign: NOVEMBER_SPEND_BY_CAMPAIGN,
        weeklyFollows: NOVEMBER_WEEKLY_FOLLOWS,
        previousMonth: {
          kpiData: OCTOBER_KPI_DATA,
          label: "October",
          dailyData: OCTOBER_DAILY_DATA as DailyData,
        },
        priorMonthsDaily: [APRIL_DAILY_DATA, MAY_DAILY_DATA, JUNE_DAILY_DATA, JULY_DAILY_DATA, AUGUST_DAILY_DATA, SEPTEMBER_DAILY_DATA, OCTOBER_DAILY_DATA] as DailyData[],
        audienceTest: null,
        testing: NOVEMBER_TESTING as TestingContext | null,
        igDailyFollows: NOVEMBER_IG_DAILY_FOLLOWS as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: NOVEMBER_OVERVIEW_ANALYSIS as OverviewAnalysis | null,
      }
    default:
      return {
        dailyData: APRIL_DAILY_DATA,
        adsData: APRIL_ADS_DATA,
        kpiData: APRIL_KPI_DATA,
        spendByCampaign: APRIL_SPEND_BY_CAMPAIGN,
        weeklyFollows: APRIL_WEEKLY_FOLLOWS,
        previousMonth: null,
        priorMonthsDaily: [] as DailyData[],
        audienceTest: null,
        testing: null as TestingContext | null,
        igDailyFollows: null as IgDailyFollow[] | null,
        demographics: null as AudienceDemographics | null,
        overviewAnalysis: null as OverviewAnalysis | null,
      }
  }
}

// Engagement CPF (cost per follow) for a month, from its ad-level aggregate.
function engagementCPF(ads: AdData[]): number | null {
  let spend = 0
  let follows = 0
  for (const ad of ads) {
    if (ad.campaign === "Engagement") {
      spend += ad.spend
      follows += ad.follows
    }
  }
  return follows > 0 ? spend / follows : null
}

// Engagement CPF by month since the campaign launched in April, up to and including
// the selected month. Each earlier month is its final CPF; the latest (in-progress)
// month is month-to-date. Powers the Progress tab's "CPF since launch" trend chart.
const CPF_HISTORY_MONTHS: { key: MonthKey; label: string; ads: AdData[] }[] = [
  { key: "apr-2026", label: "Apr", ads: APRIL_ADS_DATA },
  { key: "may-2026", label: "May", ads: MAY_ADS_DATA },
  { key: "jun-2026", label: "Jun", ads: JUNE_ADS_DATA },
  { key: "jul-2026", label: "Jul", ads: JULY_ADS_DATA },
  { key: "aug-2026", label: "Aug", ads: AUGUST_ADS_DATA },
  { key: "sep-2026", label: "Sep", ads: SEPTEMBER_ADS_DATA },
  { key: "oct-2026", label: "Oct", ads: OCTOBER_ADS_DATA },
  { key: "nov-2026", label: "Nov", ads: NOVEMBER_ADS_DATA },
]

// No month is in progress right now; set this to a month key while it's partial.
const IN_PROGRESS_MONTH: MonthKey | null = null

export function getCpfHistory(month: MonthKey): { label: string; cpf: number | null; mtd: boolean }[] {
  const idx = CPF_HISTORY_MONTHS.findIndex((m) => m.key === month)
  if (idx < 0) return []
  return CPF_HISTORY_MONTHS.slice(0, idx + 1).map((m) => ({
    label: m.label,
    cpf: engagementCPF(m.ads),
    mtd: m.key === IN_PROGRESS_MONTH && m.key === month,
  }))
}
