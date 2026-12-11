import Chart from "react-apexcharts";
import { chartColors } from "../../../lib/constants";

export default function StockByCategoryChart(props) {
  const { data = [] } = props;

  const labels = data.map((item) => item.category);
  const series = data.map((item) => item.total ?? 0);
  const total = series.reduce((sum, v) => sum + v, 0);

  const options = {
    chart: { type: "donut", fontFamily: "inherit" },
    colors: chartColors.categories,
    labels,
    legend: {
      position: "bottom",
      fontSize: "11px",
      labels: { colors: chartColors.muted },
    },
    dataLabels: { enabled: false },
    plotOptions: {
      pie: {
        size: "68%",
        labels: {
          show: true,
          total: {
            show: true,
            label: "Total Stok",
            fontSize: "11px",
            color: chartColors.muted,
            formatter: () => total.toLocaleString("id-ID"),
          },
          value: {
            fontSize: "18px",
            fontWeight: 700,
            color: chartColors.brand,
            formatter: (v) => Number(v).toLocaleString("id-ID"),
          },
        },
      },
    },
    tooltip: { y: { formatter: (value) => `${value} pcs` } },
  };

  return <Chart options={options} series={series} type="donut" height={280} />;
}
