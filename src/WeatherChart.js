import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './WeatherChart.css'; 

function WeatherChart({ location }) {
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const openWeatherApiKey = 'c3e031b3ed33b62d44e256b945b8cae8';;

  const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  };

  useEffect(() => {
    if (location.latitude && location.longitude) {
      axios
        .get(
          `https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=current,minutely,daily,alerts&units=metric&appid=${openWeatherApiKey}`
        )
        .then((response) => {
          if (response.status === 200) {
            const timelineData = response.data.hourly;
            const next24Hours = timelineData.slice(0, 24);
            setHourlyData(next24Hours);
          } else {
            setError(`API 요청 실패: 상태 코드 ${response.status}`);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error(
            'API 요청 실패:',
            error.response ? error.response.data : error.message
          );
          setError('시간별 날씨 정보를 가져오는 데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [location]);

  const currentHour = new Date().getHours();

  return (
    <div className="weather-chart">
      <h2>시간별 예보</h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="weather-chart-container">
          {hourlyData.map((data, index) => {
            const date = new Date(data.dt * 1000);
            const hour = date.getHours();
            const displayHour = `${hour}시`;
            const icon = data.weather[0].icon;
            const emoji = weatherIcons[icon] || '';
            const temperature = Math.round(data.temp);
            const precipitationProbability = Math.round(data.pop * 100);
            const rainfall = data.rain ? data.rain["1h"] || 0 : 0; // 강수량 데이터 수정

            return (
              <div key={index} className="weather-item">
                <p
                  className={`weather-item-hour ${
                    currentHour === hour ? 'current' : ''
                  }`}
                >
                  {displayHour}
                </p>
                <p className="weather-item-emoji">{emoji}</p>
                <p className="weather-item-temperature" style={{ fontSize: '0.8em' }}>{temperature}°</p>
                <p className="weather-item-precipitation" style={{ fontSize: '0.8em' }}>
                  💧 {precipitationProbability}%
                </p>
                <p className="weather-item-rainfall" style={{ fontSize: '0.8em' }}>
                  {rainfall}mm
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default WeatherChart;
