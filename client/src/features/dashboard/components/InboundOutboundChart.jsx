import { chartColors } from "../../../lib/constants";
import Chart from "react-apexcharts";

export default function InboundOutboundChart(props) {
  const { data = [] } = props;

  const categories = data.map((item) => item.date);
  const inboundSeries = data.map((item) => item.in ?? 0);
  const outboundSeries = data.map((item) => item.out ?? 0);

  const options = {
    chart: { type: "bar", toolbar: { show: false }, fontFamily: "inherit" },
    colors: [chartColors.positive, chartColors.brand],
    plotOptions: { bar: { columnWidth: "55%", borderRadius: 6 } },
    dataLabels: { enabled: false },
    grid: { borderColor: chartColors.border, strokeDasharray: 4 },
    xaxis: {
      categories,
      labels: { style: { colors: chartColors.muted, fontSize: "11px" } },
    },
    yaxis: {
      labels: { style: { colors: chartColors.muted, fontSize: "11px" } },
    },
    legend: { position: "top", horizontalAlign: "right" },
    tooltip: { y: { formatter: (value) => `${value} pcs` } },
  };

  const series = [
    { name: "Barang Masuk", data: inboundSeries },
    { name: "Barang Keluar", data: outboundSeries },
  ];

  return <Chart options={options} series={series} type="bar" height={320} />;
}
