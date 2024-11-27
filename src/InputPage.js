import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./InputPage.css";

function InputPage() {
  const [customDate, setCustomDate] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("현재 위치를 사용할 수 없습니다.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log("현재 위치:", { latitude, longitude });

        try {
          const kakaoApiKey = "a5642d85cc4c43a09ed3456818c62556";
          const kakaoApiUrl = `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${longitude}&y=${latitude}`;
          const response = await axios.get(kakaoApiUrl, {
            headers: { Authorization: `KakaoAK ${kakaoApiKey}` },
          });

          const regionName =
            response.data.documents[0]?.address?.region_2depth_name || "알 수 없는 위치";
          console.log(`현재 위치 구: ${regionName}`);

          setCustomLocation(regionName); // 입력 필드에 구만 설정
        } catch (err) {
          console.error("현재 위치 주소 변환 오류:", err);
          setError("현재 위치를 가져오는 데 실패했습니다.");
        }
      },
      (err) => {
        console.error("현재 위치를 가져오지 못했습니다:", err);
        alert("현재 위치를 가져올 수 없습니다.");
      }
    );
  };

  const handleSubmit = () => {
    if (!customLocation) {
      alert("위치를 입력해주세요.");
      return;
    }

    navigate("/recommendation", {
      state: {
        customDate: customDate || new Date().toISOString().split("T")[0],
        customLocation: customLocation,
        addressName: customLocation,
        additionalInfo: additionalInfo, // 추가 입력사항
      },
    });
  };

  const handleBackToMain = () => {
    navigate("/");
  };

  return (
    <div className="weather-input-container">
      <div className="input-group">
        <label htmlFor="customDate">날짜:</label>
        <input
          type="date"
          id="customDate"
          value={customDate}
          onChange={(e) => setCustomDate(e.target.value)}
        />
      </div>
      <div className="input-group">
        <label htmlFor="customLocation">위치:</label>
        <div className="location-input-wrapper">
          <input
            type="text"
            id="customLocation"
            placeholder="예: 성북구"
            value={customLocation}
            onChange={(e) => setCustomLocation(e.target.value)}
          />
          <button onClick={handleSetCurrentLocation} className="btn btn-secondary">
            현재위치로 설정
          </button>
        </div>
      </div>
      {/* 추가 입력사항 */}
      <div className="input-group">
        <label htmlFor="additionalInfo">추가 입력사항:</label>
        <textarea
          id="additionalInfo"
          placeholder="코디 추천을 위해 추가로 입력하고 싶은 내용을 작성하세요."
          value={additionalInfo}
          onChange={(e) => setAdditionalInfo(e.target.value)}
          rows="4"
        />
      </div>
      <div className="button-group">
        <button onClick={handleSubmit} className="btn">
          조회하기
        </button>
        <button onClick={handleBackToMain} className="btn btn-back">
          뒤로가기
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default InputPage;
