import React, { useState } from "react";
import { useNavigate,useLocation } from "react-router-dom";
import axios from "axios";
import "./InputPage.css";
import { Home, Shirt, User } from 'lucide-react';

function InputPage() {
  const [customDate, setCustomDate] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState(""); 
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const currentLocation = useLocation();

  const handleHomeClick = () => {
    navigate('/');
  };

  const handleSetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("현재 위치를 사용할 수 없습니다.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log("현재 위치:", { latitude, longitude });

        try {
          const kakaoApiKey = process.env.REACT_APP_KAKAO_REST_API_KEY;
          const kakaoApiUrl = `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${longitude}&y=${latitude}`;
          const response = await axios.get(kakaoApiUrl, {
            headers: { Authorization: `KakaoAK ${kakaoApiKey}` },
          });

          const regionName =
            response.data.documents[0]?.address?.region_2depth_name || "알 수 없는 위치";
          console.log(`현재 위치 구: ${regionName}`);

          setCustomLocation(regionName);
          setError(null);
        } catch (err) {
          console.error("현재 위치 주소 변환 오류:", err);
          setError("현재 위치를 가져오는 데 실패했습니다.");
        }
      },
      (err) => {
        console.error("현재 위치를 가져오지 못했습니다:", err);
        setError("현재 위치를 가져올 수 없습니다.");
      }
    );
  };

  const handleSubmit = () => {
    if (!customLocation) {
      setError("위치를 입력해주세요.");
      return;
    }

    navigate("/recommendation", {
      state: {
        customDate: customDate || new Date().toISOString().split("T")[0],
        customLocation: customLocation,
        addressName: customLocation,
        additionalInfo: additionalInfo,
      },
    });

  };

  return (
    <div className="input-page">
      <header className="top-bar">
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </header>
      <div className="weather-input-container">
        <h1 className="title">날씨 기반 코디 추천</h1>
        <div className="input-group">
          <label htmlFor="customDate">날짜</label>
          <input
            type="date"
            id="customDate"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label htmlFor="customLocation">위치</label>
          <div className="location-input-wrapper">
            <input
              type="text"
              id="customLocation"
              placeholder="예: 성북구"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
            />
            <button onClick={handleSetCurrentLocation} className="btn btn-secondary">
              현재위치
            </button>
          </div>
        </div>
        <div className="input-group">
          <label htmlFor="additionalInfo">추가 입력사항</label>
          <textarea
            id="additionalInfo"
            placeholder="코디 추천을 위해 추가로 입력하고 싶은 내용을 작성하세요."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            rows="4"
          />
        </div>
        <div className="button-group">
          <button onClick={handleSubmit} className="btn btn-primary">
            조회하기
          </button>
        </div>
        {error && <p className="error">{error}</p>}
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

export default InputPage;