import type { Brief } from "@/lib/data/types"
import { BriefView, FootNote } from "@/components/brief"

export interface TargetBand {
  label: string
  direction: "lower is better" | "higher is better"
  min: number
  max: number
  goalFrom: number
  goalTo: number
  actual: number
  withoutOutliers: number
  format: (v: number) => string
}

export interface GoalsCardData {
  title: string
  subtitle: string
  bands: TargetBand[]
  tile: { label: string; goal: string; value: string; status?: string; note: string }
  outliers?: {
    label: string
    subtext: string
    items: { name: string; detail: string; meta: string }[]
  }
  note?: string
  whyWeMissed?: Brief
  footnote?: string
}

const position = (band: TargetBand, v: number) => ((v - band.min) / (band.max - band.min)) * 100
const inGoal = (band: TargetBand, v: number) => v >= band.goalFrom && v <= band.goalTo

function Marker({ left, hollow, inZone }: { left: number; hollow?: boolean; inZone?: boolean }) {
  const style = hollow
    ? `bg-card border-2 ${inZone ? "border-green-600" : "border-muted-foreground"}`
    : "bg-foreground border-2 border-card"
  return (
    <span
      aria-hidden="true"
      className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${style}`}
      style={{ left: `${left}%` }}
    />
  )
}

function MarkerLabel({ left, label, value }: { left: number; label: string; value: string }) {
  return (
    <span
      className="absolute -translate-x-1/2 whitespace-nowrap text-center leading-tight"
      style={{ left: `${left}%` }}
    >
      <span className="block text-xs font-semibold text-foreground">{value}</span>
      <span className="block text-[10px] text-muted-foreground">{label}</span>
    </span>
  )
}

function TargetBandBar({ band }: { band: TargetBand }) {
  const goalLeft = position(band, band.goalFrom)
  const goalWidth = position(band, band.goalTo) - goalLeft
  const actualLeft = position(band, band.actual)
  const cleanLeft = position(band, band.withoutOutliers)
  const cleanInZone = inGoal(band, band.withoutOutliers)

  return (
    <div>
      <p className="flex items-baseline gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{band.label}</span>
        <span className="text-[10px] text-muted-foreground">{band.direction}</span>
      </p>
      <p className="sr-only">
        {`Goal ${band.format(band.goalFrom)} to ${band.format(band.goalTo)}. Actual ${band.format(band.actual)}, outside the goal. Without outliers ${band.format(band.withoutOutliers)}, ${cleanInZone ? "inside" : "outside"} the goal.`}
      </p>

      <div aria-hidden="true" className="mt-2">
        <div className="relative h-4">
          <span
            className="absolute bottom-0 text-center text-[10px] font-medium text-green-700"
            style={{ left: `${goalLeft}%`, width: `${goalWidth}%` }}
          >
            Goal
          </span>
        </div>
        <div className="relative h-2.5 rounded-full bg-muted">
          <span
            className="absolute inset-y-0 rounded-full bg-green-600/20"
            style={{ left: `${goalLeft}%`, width: `${goalWidth}%` }}
          />
          <Marker left={actualLeft} />
          <Marker left={cleanLeft} hollow inZone={cleanInZone} />
        </div>
        <div className="relative mt-1.5 h-8 text-[10px] text-muted-foreground">
          <span className="absolute left-0">{band.format(band.min)}</span>
          <span className="absolute right-0">{band.format(band.max)}</span>
          <MarkerLabel left={actualLeft} label="Actual" value={band.format(band.actual)} />
          <MarkerLabel left={cleanLeft} label="Without outliers" value={band.format(band.withoutOutliers)} />
        </div>
      </div>
    </div>
  )
}

export function GoalsCard({ data }: { data: GoalsCardData }) {
  const { title, subtitle, bands, tile, outliers, note, whyWeMissed, footnote } = data
  const hasWhy = !!whyWeMissed && (!!whyWeMissed.takeaway || (whyWeMissed.bullets?.length ?? 0) > 0)

  return (
    <section className="bg-card border border-border rounded-xl p-4" aria-labelledby="goals-card-title">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1 h-4 bg-primary rounded-full" />
        <h3 id="goals-card-title" className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{subtitle}</p>

      <div className="mt-4 flex flex-col gap-5">
        {bands.map((band) => (
          <TargetBandBar key={band.label} band={band} />
        ))}
      </div>

      <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border/60 p-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{tile.label}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{tile.goal}</p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className={`text-lg font-semibold ${tile.status ? "text-foreground" : "text-muted-foreground"}`}>
              {tile.value}
            </span>
            {tile.status && <span className="text-[10px] font-medium text-green-700">{tile.status}</span>}
          </p>
          <p className="text-[10px] text-muted-foreground">{tile.note}</p>
        </div>

        {outliers && (
          <div className="rounded-lg border border-border/60 p-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{outliers.label}</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground text-pretty">{outliers.subtext}</p>
            <ul className="mt-2 flex flex-col gap-2">
              {outliers.items.map((item) => (
                <li key={item.name}>
                  <p className="text-xs font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{item.detail}</p>
                  <p className="text-[10px] text-muted-foreground">{item.meta}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {note && <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground text-pretty">{note}</p>}

      {hasWhy && (
        <div className="mt-4 pt-3 border-t border-border/60">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">Why we missed</p>
          <BriefView brief={whyWeMissed!} />
        </div>
      )}

      {footnote && <FootNote text={footnote} className="mt-3 pt-3 border-t border-border/60" />}
    </section>
  )
}
