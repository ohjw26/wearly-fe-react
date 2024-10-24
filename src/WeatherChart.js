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

  const API_KEY = 'HUIlyYzBBtoGziZqn6V1yZYzHeIVPRQ0'; // Tomorrow.io API 키

  useEffect(() => {
    if (location.latitude && location.longitude) {
      axios
        .get(`https://api.tomorrow.io/v4/timelines?location=${location.latitude},${location.longitude}&fields=temperature&timesteps=1h&apikey=${API_KEY}`)
        .then((response) => {
          if (response.status === 200) {
            const timelineData = response.data.data.timelines[0].intervals;

            // 현재 시간부터 24시간 동안의 데이터만 필터링
            const currentTime = new Date();
            const next24Hours = timelineData.filter((data) => {
              const dataTime = new Date(data.startTime);
              return dataTime >= currentTime && dataTime < new Date(currentTime.getTime() + 24 * 60 * 60 * 1000);
            });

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

  const prepareChartData = () => {
    const labels = hourlyData.map((data) => {
      const date = new Date(data.startTime);
      return `${date.getHours()}:00`;
    });

    const temperatures = hourlyData.map((data) => data.values.temperature);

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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // 부모 div 크기에 맞춤
    scales: {
      x: {
        ticks: {
          autoSkip: true,
          maxTicksLimit: 10, // x축의 너무 많은 라벨 제한
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '250px', position: 'relative' }}> {/* 부모 div는 relative */}
      <h2>시간별 날씨</h2>
      <div style={{ position: 'absolute', top: '15px', width: '100%', height: '250px' }}> {/* 차트만 위로 45px 올림 */}
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <Line data={prepareChartData()} options={chartOptions} />
        )}
      </div>
    </div>
  );
}

export default WeatherChart;
