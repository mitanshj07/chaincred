function dayKey(timestamp) {
  return new Date(timestamp * 1000).toISOString().slice(0, 10);
}

function intensity(count) {
  if (!count) return "rgba(246,244,235,0.06)";
  if (count === 1) return "rgba(55,138,221,0.36)";
  if (count < 4) return "rgba(29,158,117,0.56)";
  if (count < 8) return "rgba(239,159,39,0.72)";
  return "rgba(216,90,48,0.86)";
}

export default function ActivityHeatmap({ txDates = [] }) {
  const counts = txDates.reduce((acc, timestamp) => {
    const key = dayKey(timestamp);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const today = new Date();
  const days = Array.from({ length: 182 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (181 - index));
    const key = date.toISOString().slice(0, 10);
    return { key, count: counts[key] || 0 };
  });

  return (
    <div className="glass-panel rounded-md p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">Activity heatmap</p>
          <p className="text-xs text-muted">Last 182 days of indexed transactions</p>
        </div>
        <span className="mono rounded-sm border border-line px-2 py-1 text-xs text-muted">{txDates.length} tx</span>
      </div>
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1">
        {days.map((day) => (
          <div
            key={day.key}
            title={`${day.key}: ${day.count} transaction${day.count === 1 ? "" : "s"}`}
            className="h-3 w-3 shrink-0 rounded-[2px] border border-white/5"
            style={{ background: intensity(day.count) }}
          />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-2 text-[11px] text-muted">
        <span>Less</span>
        {[0, 1, 3, 7, 12].map((count) => (
          <span key={count} className="h-3 w-3 rounded-[2px] border border-white/5" style={{ background: intensity(count) }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
