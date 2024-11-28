import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import WeatherChart from './WeatherChart';
import RainfallChart from './RainfallChart';
import './HomePage.css';
import { Home, Shirt, User } from 'lucide-react';
import { Spin, Alert } from 'antd'; // Ant Design 추가

function HomePage({ location, user }) {
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uvi, setUvi] = useState(null);
  const [airPollutionData, setAirPollutionData] = useState(null);
  const [rainfallData, setRainfallData] = useState([]); // 시간대별 강수량 데이터

  // 사용자 정보가 모두 입력되었는지 확인하는 함수
  const isUserInfoComplete = () => {
    return user.name && user.age && user.height && user.weight && user.style;
  };

  useEffect(() => {
    if (location.latitude && location.longitude) {
      const API_KEY = 'c3e031b3ed33b62d44e256b945b8cae8';
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${API_KEY}&units=metric`;
      const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=minutely,daily,alerts&appid=${API_KEY}&units=metric`;
      const airPollutionUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${location.latitude}&lon=${location.longitude}&appid=${API_KEY}`;

      Promise.all([
        axios.get(weatherUrl),
        axios.get(oneCallUrl),
        axios.get(airPollutionUrl),
      ])
        .then(([weatherResponse, oneCallResponse, airPollutionResponse]) => {
          setWeatherData(weatherResponse.data);
          setUvi(oneCallResponse.data.current.uvi);
          setAirPollutionData(airPollutionResponse.data.list[0].components);

          // 날짜별 강수량 데이터 생성 (24시간만 출력)
          const hourlyRainfall = oneCallResponse.data.hourly
            .slice(0, 24) // 24시간 데이터만
            .map((hour) => ({
              time: new Date(hour.dt * 1000).toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
              }),
              rainfall: hour.rain?.['1h'] || 0, // 시간대별 강수량
            }));
          setRainfallData(hourlyRainfall);

          setLoading(false);
        })
        .catch((error) => {
          setError('날씨 정보를 가져오는 데 실패했습니다.');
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

  

  return (
    <div className="home-page">
      <div className="weather-container">
        {loading ? (
          <Spin tip="날씨 데이터를 로드 중입니다...">
            <Alert
              message="데이터 로딩 중"
              description="날씨 정보를 불러오는 중입니다. 잠시만 기다려주세요."
              type="info"
            />
          </Spin>
        ) : error ? (
          <Alert
            message="오류 발생"
            description={error}
            type="error"
            showIcon
          />
        ) : weatherData ? (
          <>
            {!isUserInfoComplete() && (
              <div className="warning-message">
                회원님의 정보를 입력하시면 보다 정밀한 추천이 가능합니다😊
              </div>
            )}
            <div className="weather-card">
              <div className="location">{weatherData.name}</div>
              <div className="date">
                {new Date().toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  weekday: 'long',
                })}
              </div>
              <div className="temperature">
                {Math.round(weatherData.main.temp)}°C
              </div>
              <div className="weather-icon">
                <span style={{ fontSize: '32px' }}>
                  {getWeatherEmoji(weatherData.weather[0].icon)}
                </span>
                <span>{weatherData.weather[0].description}</span>
              </div>
              
              <div className="weather-metrics">
                <div className="metric">
                  <span className="metric-label">체감온도</span>
                  <span className="metric-value">
                    {Math.round(weatherData.main.feels_like)}°C
                  </span>
                </div>
                <div className="metric">
                  <span className="metric-label">습도</span>
                  <span className="metric-value">{weatherData.main.humidity}%</span>
                </div>
                <div className="metric">
                  <span className="metric-label">풍속</span>
                  <span className="metric-value">{weatherData.wind.speed} m/s</span>
                </div>
              </div>

              <div className="weather-metrics">
                <div className="metric">
                  <span className="metric-label">자외선</span>
                  <span className="metric-value" style={{ color: getSeverityColor(uvi, "uv") }}>
                    {uvi !== null ? uvi.toFixed(1) : 'N/A'}
                  </span>
                </div>
                <div className="metric">
                  <span className="metric-label">미세먼지</span>
                  <span className="metric-value" style={{ color: getSeverityColor(airPollutionData?.pm10, "pm10") }}>
                    {airPollutionData ? `${airPollutionData.pm10} µg/m³` : 'N/A'}
                  </span>
                </div>
                <div className="metric">
                  <span className="metric-label">초미세먼지</span>
                  <span className="metric-value" style={{ color: getSeverityColor(airPollutionData?.pm2_5, "pm2_5") }}>
                    {airPollutionData ? `${airPollutionData.pm2_5} µg/m³` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="chart-section">
              <WeatherChart location={location} />
              {rainfallData.length > 0 && <RainfallChart hourlyRainfallData={rainfallData} />}
            </div>
          </>
        ) : null}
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
