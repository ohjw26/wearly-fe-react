import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RainfallChart = ({ hourlyRainfallData = [] }) => {
  // 4시간 단위로 데이터 축소
  const groupedData = hourlyRainfallData.filter((_, index) => index % 4 === 0); // 4시간 간격 데이터 추출
  const labels = groupedData.map((data) => data.time); // 라벨
  const values = groupedData.map((data) => data.rainfall); // 강수량 데이터

  const data = {
    labels,
    datasets: [
      {
        label: "4시간 단위 강수량 (mm)",
        data: values,
        backgroundColor: "rgba(54, 162, 235, 0.7)", // 막대 색상
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
        borderRadius: 4, // 막대 끝 둥글게 처리
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false, // 범례 숨김
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.raw} mm`;
          },
        },
      },
      title: {
        display: true,
        text: "24시간 강수량 (4시간 단위)",
        font: {
          size: 16,
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "시간",
        },
        ticks: {
          color: "#666",
          font: {
            size: 12,
          },
        },
        grid: {
          display: false, // X축 그리드 숨김
        },
      },
      y: {
        title: {
          display: true,
          text: "강수량 (mm)",
        },
        ticks: {
          beginAtZero: true,
          color: "#666",
          font: {
            size: 12,
          },
        },
        grid: {
          color: "#e0e0e0",
          borderDash: [5, 5], // 점선 스타일
        },
      },
    },
    layout: {
      padding: {
        top: 10,
        bottom: 10,
      },
    },
  };

  return <Bar data={data} options={options} />;
};

export default RainfallChart;
