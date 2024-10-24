import './App.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import Weather from './Weather';
import WeatherChart from './WeatherChart';
import RecommendationPage from './RecommendationPage'; // 코디 추천 페이지 추가

function App() {
  const [location, setLocation] = useState({ latitude: null, longitude: null });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
        },
        (error) => {
          console.error("위치 정보를 가져오는 데 실패했습니다.", error);
        }
      );
    } else {
      console.error("Geolocation을 지원하지 않는 브라우저입니다.");
    }
  }, []);

  const HomePage = () => {
    const navigate = useNavigate(); // 페이지 이동을 위한 useNavigate 훅

    const handleButtonClick = () => {
      navigate('/recommendation'); // 버튼 클릭 시 추천 페이지로 이동
    };

    return (
      <div className="app-container">
        <h1>Wearly</h1>
        <div className="content-container">
          <div className="weather-info">
            <Weather location={location} />
          </div>
          <div className="weather-chart">
            <WeatherChart location={location} />
          </div>
        </div>
        <button className="recommendation-button" onClick={handleButtonClick}>
          코디 추천받으러 가기
        </button>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} /> {/* 기본 경로 */}
        <Route path="/recommendation" element={<RecommendationPage />} /> {/* 추천 페이지 */}
      </Routes>
    </Router>
  );
}

export default App;
