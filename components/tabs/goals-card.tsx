export interface GoalBand {
  min: number
  max: number
  goalFrom: number
  goalTo: number
  result: number
  format: (v: number) => string
}

export interface GoalTile {
  label: string
  goal: string
  value: string
  status: "Met" | "Missed"
  band: GoalBand
  why: string
}

export interface GoalsCardData {
  title: string
  subtitle: string
  tiles: GoalTile[]
  note?: string
}

const position = (band: GoalBand, v: number) =>
  Math.min(100, Math.max(0, ((v - band.min) / (band.max - band.min)) * 100))

function TargetBand({ band }: { band: GoalBand }) {
  const goalLeft = position(band, band.goalFrom)
  const goalWidth = position(band, band.goalTo) - goalLeft
  const resultLeft = position(band, band.result)

  return (
    <div className="mt-2.5">
      <p className="sr-only">
        {`Scale ${band.format(band.min)} to ${band.format(band.max)}. Goal range ${band.format(band.goalFrom)} to ${band.format(band.goalTo)}. Result ${band.format(band.result)}.`}
      </p>
      <div aria-hidden="true" className="relative h-1.5 rounded-full bg-muted">
        <span
          className="absolute inset-y-0 rounded-full bg-green-600/25"
          style={{ left: `${goalLeft}%`, width: `${goalWidth}%` }}
        />
        <span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-foreground"
          style={{ left: `${resultLeft}%` }}
        />
      </div>
    </div>
  )
}

function GoalTileView({ tile }: { tile: GoalTile }) {
  const met = tile.status === "Met"
  return (
    <div className="flex flex-col rounded-lg border border-border/60 p-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{tile.label}</p>
      <p className="mt-0.5 text-[10px] text-muted-foreground">{tile.goal}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="text-lg font-semibold text-foreground">{tile.value}</span>
        <span className={`text-[10px] font-medium ${met ? "text-green-700" : "text-muted-foreground"}`}>
          {tile.status}
        </span>
      </p>
      <TargetBand band={tile.band} />
      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground text-pretty">{tile.why}</p>
    </div>
  )
}

export function GoalsCard({ data }: { data: GoalsCardData }) {
  const { title, subtitle, tiles, note } = data

  return (
    <section className="bg-card border border-border rounded-xl p-4" aria-labelledby="goals-card-title">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1 h-4 bg-primary rounded-full" />
        <h3 id="goals-card-title" className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground text-pretty">{subtitle}</p>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {tiles.map((tile) => (
          <GoalTileView key={tile.label} tile={tile} />
        ))}
      </div>

      {note && <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground text-pretty">{note}</p>}
    </section>
  )
}
