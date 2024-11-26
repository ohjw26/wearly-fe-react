import React from 'react';
import { useNavigate } from 'react-router-dom';
import Weather from './Weather';
import WeatherChart from './WeatherChart';

function HomePage({ location, user }) {
  const navigate = useNavigate();

  const handleRecommendationClick = () => {
    navigate('/recommendation');
  };

  const handleMyPageClick = () => {
    navigate('/mypage');
  };

  const handleHomeClick = () => {
    navigate('/');
  };

  // 사용자 정보 검증
  const isUserInfoComplete =
    user &&
    user.name &&
    user.age &&
    user.gender &&
    user.height &&
    user.weight;

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="header-title" onClick={handleHomeClick}>
          Wearly
        </h1>
        <button className="mypage-button" onClick={handleMyPageClick}>
          mypage
        </button>
      </header>

      {/* 사용자 정보 미입력 경고 */}
      {!isUserInfoComplete && (
        <div className="warning-message">
          회원님의 정보를 입력해 주시면 보다 정밀한 추천이 가능합니다😊
        </div>
      )}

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
