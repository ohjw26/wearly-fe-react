import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Weather({ location, onWeatherData, displayWeather = true }) {
  const [weatherData, setWeatherData] = useState(null);
  const [airPollutionData, setAirPollutionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uvi, setUvi] = useState(null);

  const openWeatherApiKey = 'c3e031b3ed33b62d44e256b945b8cae8';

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
      setLoading(true);

      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}&units=metric&lang=kr`;
      const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=minutely,hourly,alerts&appid=${openWeatherApiKey}&units=metric&lang=kr`;
      const airPollutionUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${location.latitude}&lon=${location.longitude}&appid=${openWeatherApiKey}`;

      Promise.all([
        axios.get(weatherUrl),
        axios.get(oneCallUrl),
        axios.get(airPollutionUrl),
      ])
        .then(([weatherResponse, oneCallResponse, airPollutionResponse]) => {
          const weatherData = weatherResponse.data;
          const oneCallData = oneCallResponse.data;
          const airPollutionData = airPollutionResponse.data.list[0].components;

          setWeatherData({
            name: weatherData.name,
            temp: weatherData.main.temp,
            tempMax: oneCallData.daily[0].temp.max,
            tempMin: oneCallData.daily[0].temp.min,
            description: weatherData.weather[0].description,
            icon: weatherData.weather[0].icon,
            humidity: weatherData.main.humidity,
            windSpeed: weatherData.wind.speed,
            rain: weatherData.rain ? weatherData.rain["1h"] || 0 : 0, 
            snow: weatherData.snow ? weatherData.snow["1h"] || 0 : 0,
          });

          setUvi(oneCallData.current.uvi);
          setAirPollutionData(airPollutionData);

          if (onWeatherData) {
            onWeatherData({
              name: weatherData.name,
              temp: weatherData.main.temp,
              tempMax: oneCallData.daily[0].temp.max,
              tempMin: oneCallData.daily[0].temp.min,
              description: weatherData.weather[0].description,
              icon: weatherData.weather[0].icon,
              humidity: weatherData.main.humidity,
              windSpeed: weatherData.wind.speed,
              uvi: oneCallData.current.uvi,
              airPollution: airPollutionData,
              rain: weatherData.rain ? weatherData.rain["1h"] || 0 : 0,
              snow: weatherData.snow ? weatherData.snow["1h"] || 0 : 0,
            });
          }

          setLoading(false);
        })
        .catch(() => {
          setError('날씨 정보를 가져오는 데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [location]);

  const getCustomWeatherDescription = (description) => {
    const lowerCaseDescription = description.toLowerCase();
    return weatherDescriptionMap[lowerCaseDescription] || description;
  };

  const getSeverityColor = (value, type) => {
    if (type === "uv") {
      if (value <= 2) return "green";
      if (value <= 5) return "#FFD700"; 
      if (value <= 7) return "orange";
      return "red";
    } else if (type === "pm10" || type === "pm2_5") {
      if (value <= 15) return "green";
      if (value <= 35) return "#FFD700"; 
      if (value <= 75) return "orange";
      return "red";
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      {error ? (
        <p>{error}</p>
      ) : weatherData ? (
        <div>
          {/* 현재 위치와 날짜/시간 */}
          <h1 style={{ margin: '10px 0' }}>{weatherData.name}</h1>
          <p style={{ margin: '5px 0', fontSize: '18px' }}>{new Date().toLocaleString()}</p>

          {/* 날씨 아이콘 */}
          <img
            src={`http://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
            alt={weatherData.description}
            style={{ width: '100px', height: '100px', margin: '10px 0' }}
          />

          {/* 날씨 정보 */}
          <h2 style={{ margin: '5px 0'}}>{weatherData.temp.toFixed(1)}°C</h2>
          <p style={{ margin: '10px 0', fontSize: '16px' }}>습도: {weatherData.humidity}%</p>
          <p style={{ margin: '10px 0', fontSize: '16px' }}>풍속: {weatherData.windSpeed} m/s</p>
          <p>자외선: <span style={{ margin: '10px 0', fontSize: '16px', color: getSeverityColor(uvi, "uv") }}>{uvi}</span></p>
          <p>미세먼지: <span style={{ color: getSeverityColor(airPollutionData?.pm10, "pm10") }}>{airPollutionData ? airPollutionData.pm10 + " µg/m³" : '데이터 없음'}</span></p>
          <p>초미세먼지: <span style={{ color: getSeverityColor(airPollutionData?.pm2_5, "pm2_5") }}>{airPollutionData ? airPollutionData.pm2_5 + " µg/m³" : '데이터 없음'}</span></p>
        </div>
      ) : null}
    </div>
  );
}
