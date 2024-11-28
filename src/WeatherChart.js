import React, { useState, useEffect } from 'react';
import axios from 'axios';

function WeatherChart({ location }) {
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_KEY = 'c3e031b3ed33b62d44e256b945b8cae8';

  useEffect(() => {
    if (location.latitude && location.longitude) {
      axios
        .get(
          `https://api.openweathermap.org/data/3.0/onecall?lat=${location.latitude}&lon=${location.longitude}&exclude=current,minutely,daily,alerts&units=metric&appid=${API_KEY}`
        )
        .then((response) => {
          if (response.status === 200) {
            const timelineData = response.data.hourly;
            const next24Hours = timelineData.slice(0, 24); // 24시간 데이터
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

  const currentHour = new Date().getHours(); // 현재 시간 가져오기

  return (
    <div style={{ width: '100%', padding: '20px', backgroundColor: '#f9f9f9' }}>
      <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>시간별 날씨</h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div
          style={{
            display: 'flex',
            overflowX: 'auto',
            padding: '10px',
            gap: '20px',
            alignItems: 'center',
            scrollbarWidth: 'thin', // Firefox용
            scrollbarColor: '#ccc transparent',
          }}
          className="custom-scroll"
        >
          {hourlyData.map((data, index) => {
            const date = new Date(data.dt * 1000);
            const hour = date.getHours();
            const displayHour = `${hour}시`;
            const icon = data.weather[0].icon; // 아이콘 코드
            const temperature = Math.round(data.temp); // 온도
            const precipitationProbability = Math.round(data.pop * 100); // 강수 확률 (%)
            const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`; // 아이콘 URL

            return (
              <div
                key={index}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: '60px',
                }}
              >
                <p
                  style={{
                    fontSize: '14px',
                    marginBottom: '5px',
                    fontWeight: currentHour === hour ? 'bold' : 'normal', // 현재 시간은 굵게 표시
                  }}
                >
                  {displayHour}
                </p>
                <img src={iconUrl} alt="weather icon" style={{ width: '40px' }} />
                <p style={{ fontSize: '14px', marginTop: '5px' }}>{temperature}°</p>
                <p style={{ fontSize: '12px', color: '#007BFF' }}>
                  💧 {precipitationProbability}%
                </p>
              </div>
            );
          })}
        </div>
      )}
      <style>
        {`
        .custom-scroll {
          scroll-behavior: smooth; /* 부드러운 스크롤 */
        }

        .custom-scroll::-webkit-scrollbar {
          height: 6px; /* 스크롤바 높이 */
        }

        .custom-scroll::-webkit-scrollbar-thumb {
          background-color: #ccc; /* 스크롤바 색상 */
          border-radius: 10px; /* 둥근 모서리 */
        }

        .custom-scroll::-webkit-scrollbar-track {
          background: transparent; /* 스크롤바 트랙 배경 */
        }
        `}
      </style>
    </div>
  );
}

export default WeatherChart;
