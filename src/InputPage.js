import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./InputPage.css";

function InputPage() {
  const [customDate, setCustomDate] = useState("");
  const [customLocation, setCustomLocation] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    if (!customLocation) {
      alert("위치를 입력해주세요.");
      return;
    }

    // 날짜와 위치 정보를 recommendation 페이지로 전달
    navigate("/recommendation", {
      state: { 
        customDate: customDate || new Date().toISOString().split("T")[0], 
        customLocation 
      },
    });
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
        <input
          type="text"
          id="customLocation"
          placeholder="도시 이름 입력"
          value={customLocation}
          onChange={(e) => setCustomLocation(e.target.value)}
        />
      </div>
      <button onClick={handleSubmit} className="btn">
        조회하기
      </button>
    </div>
  );
}

export default InputPage;
