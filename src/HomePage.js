import React from 'react';
import { useNavigate } from 'react-router-dom';
import Weather from './Weather';
import WeatherChart from './WeatherChart';

function HomePage({ location }) {
  const navigate = useNavigate();

  const handleRecommendationClick = () => {
    navigate('/recommendation');
  };

  const handleMyPageClick = () => {
    navigate('/mypage');
  };

  return (
    <div className="app-container">
      
      <header className="header">
        <h1 className="header-title">Wearly</h1>
        <button className="mypage-button" onClick={handleMyPageClick}>
          mypage
        </button>
      </header>

      <div className="content-container">
        <div className="weather-info">
          <Weather location={location} />
        </div>
        <div className="weather-chart">
          <WeatherChart location={location} />
        </div>
      </div>

      <button className="recommendation-button" onClick={handleRecommendationClick}>
        코디 추천받으러 가기
      </button>

    </div>
  );
}

export default HomePage;
