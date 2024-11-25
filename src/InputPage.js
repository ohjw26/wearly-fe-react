import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./InputPage.css";

function InputPage() {
  const [customDate, setCustomDate] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!customLocation) {
      alert("위치를 입력해주세요.");
      return;
    }

    try {
      const kakaoApiKey = "a5642d85cc4c43a09ed3456818c62556";
      const kakaoApiUrl = `https://dapi.kakao.com/v2/local/search/address.json?query=${customLocation}`;
      const response = await axios.get(kakaoApiUrl, {
        headers: { Authorization: `KakaoAK ${kakaoApiKey}` },
      });

      console.log("Kakao API 응답 데이터:", response.data);

      if (response.data.documents.length === 0) {
        setError("입력한 위치를 찾을 수 없습니다.");
        return;
      }

      const { x: longitude, y: latitude, address_name } = response.data.documents[0];
      console.log(`입력한 위치: ${customLocation}`);
      console.log(`검색된 주소: ${address_name}`);
      console.log(`위도: ${latitude}, 경도: ${longitude}`);

      navigate("/recommendation", {
        state: {
          customDate: customDate || new Date().toISOString().split("T")[0],
          customLocation: { latitude, longitude },
          addressName: address_name,
        },
      });
    } catch (err) {
      console.error("Kakao API 요청 오류:", err);
      setError("위치 정보를 가져오는 데 실패했습니다.");
    }
  };

  return (
    <div className="weather-input-container">
      <h1>날씨와 위치 입력</h1>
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
        <input
          type="text"
          id="customLocation"
          placeholder="예: 성북구"
          value={customLocation}
          onChange={(e) => setCustomLocation(e.target.value)}
        />
      </div>
      {error && <p className="error">{error}</p>}
      <button onClick={handleSubmit} className="btn">
        조회하기
      </button>
    </div>
  );
}

export default InputPage;
