import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const RainfallChart = ({ hourlyRainfallData = [] }) => {
  // 시간대별 강수량 데이터
  const labels = hourlyRainfallData.map((data) => data.time); 
  const values = hourlyRainfallData.map((data) => data.rainfall); 

  const data = {
    labels,
    datasets: [
      {
        label: "시간대별 강수량 (mm)",
        data: values,
        borderColor: "rgba(75, 192, 192, 1)",
        backgroundColor: "rgba(75, 192, 192, 0.2)", 
        borderWidth: 2,
        pointBackgroundColor: "rgba(75, 192, 192, 1)", 
        pointRadius: 4, 
        pointHoverRadius: 6, 
        tension: 0, 
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
        },
      },
      y: {
        title: {
          display: true,
          text: "강수량 (mm)",
        },
        beginAtZero: true, 
      },
    },
  };

  return <Line data={data} options={options} />;
};

export default RainfallChart;
