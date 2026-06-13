import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export default function ScoreHistoryChart({ history = [] }) {
  const rows = history.slice(-14);
  const data = {
    labels: rows.map((row) => new Date(row.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })),
    datasets: [
      {
        label: "Overall score",
        data: rows.map((row) => row.score),
        borderColor: "#EF9F27",
        backgroundColor: "rgba(239,159,39,0.12)",
        pointBackgroundColor: "#f6f4eb",
        tension: 0.35,
        fill: true
      }
    ]
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { color: "rgba(246,244,235,0.07)" }, ticks: { color: "#888780", maxRotation: 0 } },
      y: { min: 0, max: 100, grid: { color: "rgba(246,244,235,0.08)" }, ticks: { color: "#888780" } }
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    }
  };

  return (
    <div className="glass-panel rounded-md p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">Score history</p>
          <p className="text-xs text-muted">Stored in this browser after each profile refresh</p>
        </div>
        <span className="mono rounded-sm border border-line px-2 py-1 text-xs text-muted">{rows.length} pts</span>
      </div>
      <div className="h-56">
        {rows.length > 1 ? (
          <Line data={data} options={options} />
        ) : (
          <div className="flex h-full items-center justify-center rounded-md border border-dashed border-line text-sm text-muted">
            Refresh this profile over time to build a local score trail.
          </div>
        )}
      </div>
    </div>
  );
}
