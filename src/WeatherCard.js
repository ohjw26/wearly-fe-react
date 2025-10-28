import React from 'react';
import { Sun, Wind, Droplets } from 'lucide-react';
import { WiHumidity } from "react-icons/wi";
import { FaTemperatureHigh } from "react-icons/fa";
import { RiSurgicalMaskFill, RiMistFill } from "react-icons/ri";

function WeatherCard({ date, location, weatherData }) {
  const getWeatherEmoji = (weatherCode) => {
    const weatherMap = {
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
    return weatherMap[weatherCode] || '🌈';
  };

  const getSeverityColor = (value, type) => {
    if (type === 'uv') {
      if (value <= 2) return 'green';
      if (value <= 5) return '#FFD700';
      if (value <= 7) return 'orange';
      return 'red';
    } else if (type === 'pm10' || type === 'pm2_5') {
      if (value <= 15) return 'green';
      if (value <= 35) return '#FFD700';
      if (value <= 75) return 'orange';
      return 'red';
    }
  };

  // 데이터 유효성 검사 및 기본값 설정
  const safeWeatherData = weatherData || {};
  const weatherDescription = safeWeatherData.description || '정보 없음';
  const weatherTemp = safeWeatherData.temp || 0;
  const weatherHumidity = safeWeatherData.humidity || 'N/A';
  const weatherWindSpeed = safeWeatherData.windSpeed || 'N/A';
  const weatherUVI = safeWeatherData.uvi || 'N/A';
  const airPollution = safeWeatherData.airPollution || {};
  const weatherIcon = safeWeatherData.weather && safeWeatherData.weather[0]?.icon;

  return (
    <div className="weather-card animate-fade-in">
      <div className="location">{location || '위치 정보 없음'}</div>
      <div className="date">{date || '날짜 정보 없음'}</div>
      <div className="temperature animate-bounce-in">
        {Math.round(weatherTemp)}°C
      </div>
      <div className="weather-icon animate-fade-in">
        <span>{getWeatherEmoji(weatherIcon)}</span>
        <span>{weatherDescription}</span>
      </div>
      <div className="weather-metrics-grid">
        <div className="metric-box animate-slide-in" style={{ '--delay': '0s' }}>
          <FaTemperatureHigh className="metric-icon" />
          <span className="metric-label">체감온도</span>
          <span className="metric-value">{Math.round(weatherTemp)}°C</span>
        </div>
        <div className="metric-box animate-slide-in" style={{ '--delay': '0.1s' }}>
          <WiHumidity className="metric-icon" />
          <span className="metric-label">습도</span>
          <span className="metric-value">{weatherHumidity}%</span>
        </div>
        <div className="metric-box animate-slide-in" style={{ '--delay': '0.2s' }}>
          <Wind className="metric-icon" />
          <span className="metric-label">풍속</span>
          <span className="metric-value">{weatherWindSpeed} m/s</span>
        </div>
        <div className="metric-box animate-slide-in" style={{ '--delay': '0.3s' }}>
          <Sun className="metric-icon" />
          <span className="metric-label">자외선</span>
          <span className="metric-value" style={{ color: getSeverityColor(weatherUVI, "uv") }}>
            {weatherUVI !== 'N/A' ? weatherUVI.toFixed(1) : 'N/A'}
          </span>
        </div>
        <div className="metric-box animate-slide-in" style={{ '--delay': '0.4s' }}>
          <RiSurgicalMaskFill className="metric-icon" />
          <span className="metric-label">미세먼지</span>
          <span className="metric-value" style={{ color: getSeverityColor(airPollution.pm10 || 0, "pm10") }}>
            {airPollution.pm10 || 'N/A'} µg/m³
          </span>
        </div>
        <div className="metric-box animate-slide-in" style={{ '--delay': '0.5s' }}>
          <RiMistFill className="metric-icon" />
          <span className="metric-label">초미세먼지</span>
          <span className="metric-value" style={{ color: getSeverityColor(airPollution.pm2_5 || 0, "pm2_5") }}>
            {airPollution.pm2_5 || 'N/A'} µg/m³
          </span>
        </div>
      </div>
    </div>
  );
}

export default WeatherCard;
