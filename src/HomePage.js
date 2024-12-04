import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import WeatherChart from './WeatherChart';
import RainfallChart from './RainfallChart';
import './HomePage.css';
import { Home, Shirt, User } from 'lucide-react';
import { Spin, Alert } from 'antd';
import { useLoading } from './LoadingContext';
import GlobalLoading from './GlobalLoading';

function HomePage({ location, user }) {
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const [weatherData, setWeatherData] = useState(null);
  const [addressName, setAddressName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uvi, setUvi] = useState(null);
  const [airPollutionData, setAirPollutionData] = useState(null);
  const [rainfallData, setRainfallData] = useState([]);

  const handleHomeClick = () => {
    navigate('/');
  };

  const isUserInfoComplete = () => {
    return user.name && user.age && user.height && user.weight && user.style;
  };

  useEffect(() => {
    if (location.latitude && location.longitude) {
      const kakaoApiKey = process.env.REACT_APP_KAKAO_REST_API_KEY;
      const openWeatherApiKey = process.env.REACT_APP_OPENWEATHER_API_KEY;

      const kakaoApiUrl = `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${location.longitude}&y=${location.latitude}`;

      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}&units=metric&lang=kr`;
      const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=minutely,daily,alerts&appid=${openWeatherApiKey}&units=metric&lang=kr`;
      const airPollutionUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}`;

      Promise.all([
        axios.get(weatherUrl),
        axios.get(oneCallUrl),
        axios.get(airPollutionUrl),
        axios.get(kakaoApiUrl, { headers: { Authorization: `KakaoAK ${kakaoApiKey}` } })
      ])
        .then(([weatherResponse, oneCallResponse, airPollutionResponse, kakaoResponse]) => {
          setWeatherData(weatherResponse.data);
          setUvi(oneCallResponse.data.current.uvi);
          setAirPollutionData(airPollutionResponse.data.list[0].components);

          const dongName = kakaoResponse.data.documents[0]?.address?.region_2depth_name || '위치 정보를 가져올 수 없습니다.';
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
          setError('데이터를 가져오는 데 실패했습니다.');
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

  return (
    <div className="home-page">
      <header className="top-bar">
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </header>
      <div className="weather-container">
        {loading ? (
          <GlobalLoading/>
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
              <Alert
                message={
                  <>
                    회원님의 정보를 입력하시면 보다 정밀한 추천이 가능합니다😊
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

            <div className="weather-card">
              <div className="location">{addressName}</div>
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

            </div>

            <div className="chart-section">
              <WeatherChart location={location} />
              {/* {rainfallData.length > 0 && <RainfallChart hourlyRainfallData={rainfallData} />} */}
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