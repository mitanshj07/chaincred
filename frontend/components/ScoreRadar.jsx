import {
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function ScoreRadar({ scores }) {
  const data = {
    labels: ["DeFi", "Builder", "DAO", "Holder", "Longevity"],
    datasets: [
      {
        label: "Score",
        data: [
          scores.defiScore,
          scores.builderScore,
          scores.daoScore,
          scores.holderScore,
          scores.longevityScore
        ],
        borderColor: "#EF9F27",
        pointBackgroundColor: "#f6f4eb",
        pointBorderColor: "#0a0a0f",
        backgroundColor: "rgba(239,159,39,0.10)",
        borderWidth: 2
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: { display: false, stepSize: 20 },
        angleLines: { color: "rgba(246,244,235,0.10)" },
        grid: { color: "rgba(246,244,235,0.10)" },
        pointLabels: { color: "#888780", font: { size: 11 } }
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    }
  };

  return (
    <div className="glass-panel rounded-md p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">Score topology</p>
          <p className="text-xs text-muted">Five-axis reputation contour</p>
        </div>
        <span className="mono rounded-sm border border-line px-2 py-1 text-xs text-muted">0-100</span>
      </div>
      <div className="h-72">
        <Radar data={data} options={options} />
      </div>
    </div>
  );
}
