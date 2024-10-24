import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Weather({ location, customLocationName, onWeatherData, displayWeather = true }) {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_KEY = 'ce26337db0684be9c487f5a29a80533c'; // OpenWeatherMap API 키

  // 날씨 설명을 커스터마이징할 수 있는 매핑 테이블
  const weatherDescriptionMap = {
    'clear sky': '맑음',
    'few clouds': '구름 조금',
    'scattered clouds': '구름',
    'broken clouds': '구름',
    'overcast clouds': '흐림',
    'shower rain': '소나기',
    'rain': '비',
    'thunderstorm': '뇌우',
    'snow': '눈',
    'mist': '안개',
  };

  useEffect(() => {
    if (location.latitude && location.longitude) {
      axios
        .get(`https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${API_KEY}&units=metric`)
        .then((response) => {
          setWeatherData(response.data);
          setLoading(false);
          if (onWeatherData) {
            onWeatherData(response.data); // 날씨 데이터를 부모 컴포넌트로 전달
          }
        })
        .catch((error) => {
          setError('날씨 정보를 가져오는 데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [location]);

  // 날씨 설명을 커스터마이징하여 반환하는 함수
  const getCustomWeatherDescription = (description) => {
    const lowerCaseDescription = description.toLowerCase(); // 소문자로 변환 후 매핑
    return weatherDescriptionMap[lowerCaseDescription] || description; // 매핑 테이블에 없으면 기본 설명 사용
  };

  return (
    <div>
      {displayWeather && (
        <>
          <h2>현재 위치의 날씨</h2>
          {loading ? (
            <p>Loading...</p>
          ) : error ? (
            <p>{error}</p>
          ) : weatherData ? (
            <div>
              <p>지역: {customLocationName || weatherData.name}</p>
              <p>온도: {weatherData.main.temp}°C</p>
              <p>날씨: {getCustomWeatherDescription(weatherData.weather[0].description)}</p>
              <p>습도: {weatherData.main.humidity}%</p>
              <p>풍속: {weatherData.wind.speed} m/s</p>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

export default Weather;
