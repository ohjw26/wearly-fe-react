import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function WeatherChart({ location }) {
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_KEY = 'c3e031b3ed33b62d44e256b945b8cae8'; 

  useEffect(() => {
    if (location.latitude && location.longitude) {
      axios
        .get(`https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=current,minutely,daily,alerts&units=metric&appid=${API_KEY}`)
        .then((response) => {
          if (response.status === 200) {
            const timelineData = response.data.hourly;
            const next24Hours = timelineData.slice(0, 24); // 24시간 데이터만
            setHourlyData(next24Hours);
          } else {
            setError(`API 요청 실패: 상태 코드 ${response.status}`);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error('API 요청 실패:', error.response ? error.response.data : error.message);
          setError('시간별 날씨 정보를 가져오는 데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [location]);

  const prepareTemperatureChartData = () => {
    const labels = hourlyData.map((data) => {
      const date = new Date(data.dt * 1000);
      return `${date.getHours()}:00`;
    });
    const temperatures = hourlyData.map((data) => data.temp);

    return {
      labels,
      datasets: [
        {
          label: '시간별 온도 (°C)',
          data: temperatures,
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderWidth: 1,
        },
      ],
    };
  };

  const preparePrecipitationChartData = () => {
    const labels = hourlyData.map((data) => {
      const date = new Date(data.dt * 1000);
      return `${date.getHours()}:00`;
    });
  
    const precipitationAmount = hourlyData.map((data) => data.rain ? data.rain['1h'] : 0);
    const snowfallAmount = hourlyData.map((data) => data.snow ? data.snow['1h'] : 0);
  
    return {
      labels,
      datasets: [
        {
          label: '시간별 강수량 (mm)',
          data: precipitationAmount,
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderWidth: 1,
        },
        {
          label: '시간별 강설량 (mm)',
          data: snowfallAmount,
          borderColor: 'rgba(255, 99, 132, 1)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderWidth: 1,
        },
      ],
    };
  };
  

  const temperatureChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return Number.isInteger(value) ? value : null; 
          },
        },
      },
      x: {
        ticks: {
          autoSkip: true,
          maxTicksLimit: 10,
        },
      },
    },
  };

  const precipitationChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
      x: {
        ticks: {
          autoSkip: true,
          maxTicksLimit: 10,
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', position: 'relative' }}>
      <div style={{ width: '100%', height: '200px', marginBottom: '30px' }}>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <Line data={prepareTemperatureChartData()} options={temperatureChartOptions} />
        )}
      </div>
      <div style={{ width: '100%', height: '200px' }}>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <Line data={preparePrecipitationChartData()} options={precipitationChartOptions} />
        )}
      </div>
    </div>
  );
}

export default WeatherChart;
