'use client'

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Home, Shirt, User, Sun, Wind, Droplets } from 'lucide-react';
import { Alert } from 'antd';
import GlobalLoading from './GlobalLoading';
import './HomePage.css';
import { WiHumidity, WiRaindrop } from "react-icons/wi";
import { FaTemperatureHigh, FaTshirt, FaShoePrints, FaHatWizard } from "react-icons/fa";
import { RiSurgicalMaskFill, RiMistFill } from "react-icons/ri";

function HomePage({ location, user }) {
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const [weatherData, setWeatherData] = useState(null);
  const [addressName, setAddressName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uvi, setUvi] = useState(null);
  const [airPollutionData, setAirPollutionData] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [rainfallData, setRainfallData] = useState([]);

  const isUserInfoComplete = () => {
    return user.name && user.age && user.height && user.weight && user.style;
  };

  useEffect(() => {
    if (location.latitude && location.longitude) {
      const kakaoApiKey = 'a5642d85cc4c43a09ed3456818c62556';
      const openWeatherApiKey = 'c3e031b3ed33b62d44e256b945b8cae8';

      Promise.all([
        axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}&units=metric&lang=kr`),
        axios.get(`https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=minutely,daily,alerts&appid=${openWeatherApiKey}&units=metric&lang=kr`),
        axios.get(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}`),
        axios.get(`https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${location.longitude}&y=${location.latitude}`, {
          headers: { Authorization: `KakaoAK ${kakaoApiKey}` }
        })
      ])
        .then(([weatherResponse, oneCallResponse, airPollutionResponse, kakaoResponse]) => {
          setWeatherData(weatherResponse.data);
          setUvi(oneCallResponse.data.current.uvi);
          setAirPollutionData(airPollutionResponse.data.list[0].components);
          setHourlyData(oneCallResponse.data.hourly.slice(0, 12));
          
          const dongName = kakaoResponse.data.documents[0]?.address?.region_2depth_name || '위치 정보 없음';
          setAddressName(dongName);

          const hourlyRainfall = oneCallResponse.data.hourly
            .slice(0, 24)
            .map((hour) => ({
              time: new Date(hour.dt * 1000).toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              rainfall: hour.rain?.['1h'] || 0,
            }));
          setRainfallData(hourlyRainfall);
          
          setLoading(false);
        })
        .catch((error) => {
          console.error(error);
          setError('날씨 정보를 가져오는데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [location]);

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

  const getRecommendations = () => {
    const items = [];
    if (uvi > 7) items.push('양산', '선글라스');
    if (airPollutionData?.pm10 > 50 || airPollutionData?.pm2_5 > 50) items.push('마스크');
    if (rainfallData.some(r => r.rainfall > 0)) items.push('우산');
    return items;
  };

  if (loading) return <GlobalLoading />;
  if (error) return <Alert message="오류 발생" description={error} type="error" showIcon />;

  return (
    <div className="home-page">

      <header className="top-bar">
        <h1 className="wearly-logo">
          <span className="logo-text">Wearly</span>
        </h1>
      </header>
      <div className="weather-container">
        <div className="decorative-elements">
          <FaTshirt className="icon tshirt" />
          <FaShoePrints className="icon shoes" />
          <FaHatWizard className="icon hat" />
        </div>
        {weatherData && (
          <>
            {!isUserInfoComplete() && (
              <Alert
                message={
                  <>
                    회원님의 정보를 입력해주시면 보다 정밀한 추천이 가능합니다😊
                    <button
                      style={{
                        marginLeft: '10px',
                        padding: '0',
                        background: 'none',
                        color: '#007BFF',
                        border: 'none',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate('/mypage')}
                    >
                      정보 입력하기
                    </button>
                  </>
                }
                type="warning"
              />
            )}
            <div className="weather-card animate-fade-in">
              <div className="location">{addressName}</div>
              <div className="date">
                {new Date().toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long',
                })}
              </div>
              <div className="temperature animate-bounce-in">
                {Math.round(weatherData.main.temp)}°C
              </div>
              <div className="weather-icon animate-fade-in">
                <span>{getWeatherEmoji(weatherData.weather[0].icon)}</span>
                <span>{weatherData.weather[0].description}</span>
              </div>
              <div className="weather-metrics-grid">
                <div className="metric-box animate-slide-in" style={{ '--delay': '0s' }}>
                  <FaTemperatureHigh className="metric-icon" />
                  <span className="metric-label">체감온도</span>
                  <span className="metric-value">{Math.round(weatherData.main.feels_like)}°C</span>
                </div>
                <div className="metric-box animate-slide-in" style={{ '--delay': '0.1s' }}>
                  <WiHumidity className="metric-icon" />
                  <span className="metric-label">습도</span>
                  <span className="metric-value">{weatherData.main.humidity}%</span>
                </div>
                <div className="metric-box animate-slide-in" style={{ '--delay': '0.2s' }}>
                  <Wind className="metric-icon" />
                  <span className="metric-label">풍속</span>
                  <span className="metric-value">{weatherData.wind.speed} m/s</span>
                </div>
                <div className="metric-box animate-slide-in" style={{ '--delay': '0.3s' }}>
                  <Sun className="metric-icon" />
                  <span className="metric-label">자외선</span>
                  <span className="metric-value" style={{ color: getSeverityColor(uvi, "uv") }}>
                    {uvi !== null ? uvi.toFixed(1) : 'N/A'}
                  </span>
                </div>
                <div className="metric-box animate-slide-in" style={{ '--delay': '0.4s' }}>
                  <RiSurgicalMaskFill className="metric-icon" />
                  <span className="metric-label">미세먼지</span>
                  <span className="metric-value" style={{ color: getSeverityColor(airPollutionData?.pm10, "pm10") }}>
                    {airPollutionData ? `${airPollutionData.pm10} µg/m³` : 'N/A'}
                  </span>
                </div>
                <div className="metric-box animate-slide-in" style={{ '--delay': '0.5s' }}>
                  <RiMistFill className="metric-icon" />
                  <span className="metric-label">초미세먼지</span>
                  <span className="metric-value" style={{ color: getSeverityColor(airPollutionData?.pm2_5, "pm2_5") }}>
                    {airPollutionData ? `${airPollutionData.pm2_5} µg/m³` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="recommend-items">
                <ul className="recommend-list">
                  {uvi > 7 && (
                    <li>
                      <span role="img" aria-label="parasol">☂️</span> 자외선이 높습니다. 양산과 선글라스를 추천합니다.
                    </li>
                  )}
                  {(airPollutionData?.pm10 > 75 || airPollutionData?.pm2_5 > 35) && (
                    <li>
                      <span role="img" aria-label="mask">😷</span> 미세먼지 또는 초미세먼지가 높습니다. 마스크를 착용하세요.
                    </li>
                  )}
                  {rainfallData.some((hour) => hour.rainfall > 0) && (
                    <li>
                      <span role="img" aria-label="umbrella">🌂</span> 비가 예상됩니다. 우산을 준비하세요.
                    </li>
                  )}
                </ul>
            </div>

            <div className="chart-section animate-fade-in">
              <h3 className="forecast-title">시간별 예보</h3>
              <div className="hourly-forecast">
                {hourlyData.map((hour, index) => (
                  <div key={index} className="hourly-forecast-item animate-slide-up" style={{ '--delay': `${index * 0.1}s` }}>
                    <span className="forecast-time">
                      {new Date(hour.dt * 1000).getHours()}시
                    </span>
                    <span className="forecast-icon">
                      {getWeatherEmoji(hour.weather[0].icon)}
                    </span>
                    <span className="forecast-temp">
                      {Math.round(hour.temp)}°
                    </span>
                    <div className="forecast-precipitation">
                      <WiRaindrop className="precipitation-icon" />
                      <span>{Math.round(hour.pop * 100)}%</span>
                    </div>
                    <div className="forecast-precipitation">
                      <Droplets className="precipitation-icon" size={14} />
                      <span>{hour.rain?.['1h'] || 0}mm</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      <nav className="bottom-nav">
        <button
          className={`nav-item ${currentLocation.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
        >
          <Home size={24} />
          <span>홈</span>
        </button>
        <button
          className={`nav-item ${currentLocation.pathname === '/inputpage' ? 'active' : ''}`}
          onClick={() => navigate('/inputpage')}
        >
          <Shirt size={24} />
          <span>코디</span>
        </button>
        <button
          className={`nav-item ${currentLocation.pathname === '/mypage' ? 'active' : ''}`}
          onClick={() => navigate('/mypage')}
        >
          <User size={24} />
          <span>마이페이지</span>
        </button>
      </nav>
    </div>
  );
}

export default HomePage;