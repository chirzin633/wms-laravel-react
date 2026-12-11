import { chartColors } from "../../../lib/constants";
import Chart from "react-apexcharts";

export default function SectionUsageChart(props) {
  const { percent = 0, label = "Location Used" } = props;
  const options = {
    chart: {
      type: "radialBar",
      fontFamily: "inherit",
      sparkline: { enabled: true },
    },
    colors: [chartColors.accent],
    plotOptions: {
      radialBar: {
        hollow: { size: "68%" },
        track: { background: chartColors.track },
        dataLabels: {
          name: {
            show: true,
            offsetY: 18,
            color: chartColors.muted,
            fontSize: "11px",
          },
          value: {
            show: true,
            fontSize: "20px",
            fontWeight: 700,
            color: chartColors.brand,
            offsetY: -8,
            formatter: (v) => `${Math.round(v)}%`,
          },
        },
      },
    },
    labels: [label],
  };

  return (
    <Chart options={options} series={[percent]} type="radialBar" height={280} />
  );
}
