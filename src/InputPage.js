import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./InputPage.css";
import { Home, Shirt, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTshirt, FaShoePrints, FaHatWizard } from 'react-icons/fa';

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
          const kakaoApiKey = 'a5642d85cc4c43a09ed3456818c62556';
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
    <motion.div 
      className="input-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="background-pattern"></div>

      <div className="decorative-elements">
        <FaTshirt className="icon tshirt" />
        <FaShoePrints className="icon shoes" />
        <FaHatWizard className="icon hat" />
      </div>
      
      <motion.header 
        className="top-bar"
        initial={{ y: -70 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </motion.header>

      <motion.div 
        className="weather-input-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.5, 
          delay: 0.2,
          type: "spring",
          stiffness: 100,
          damping: 15
        }}
      >
        <motion.h1 
          className="title"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          날씨 기반 코디 추천
        </motion.h1>
        
        <motion.div 
          className="input-group"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <label htmlFor="customDate">날짜</label>
          <motion.input
            whileFocus={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            type="date"
            id="customDate"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
          />
        </motion.div>

        <motion.div 
          className="input-group"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <label htmlFor="customLocation">위치</label>
          <div className="location-input-wrapper">
            <motion.input
              whileFocus={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
              type="text"
              id="customLocation"
              placeholder="예: 성북구"
              value={customLocation}
              onChange={(e) => setCustomLocation(e.target.value)}
            />
            <motion.button 
              onClick={handleSetCurrentLocation} 
              className="btn btn-secondary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              현재위치
            </motion.button>
          </div>
        </motion.div>

        <motion.div 
          className="input-group"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <label htmlFor="additionalInfo">추가 입력사항</label>
          <motion.textarea
            whileFocus={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
            id="additionalInfo"
            placeholder="코디 추천을 위해 추가로 입력하고 싶은 내용을 작성하세요."
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            rows="4"
          />
        </motion.div>

        <motion.div 
          className="button-group"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <motion.button 
            onClick={handleSubmit} 
            className="btn btn-primary"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            조회하기
          </motion.button>
        </motion.div>

        {error && (
          <motion.p 
            className="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </motion.div>

      <motion.nav 
        className="bottom-nav"
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <motion.button 
          className={`nav-item ${currentLocation.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Home size={24} />
          <span>홈</span>
        </motion.button>
        <motion.button 
          className={`nav-item ${currentLocation.pathname === '/inputpage' ? 'active' : ''}`}
          onClick={() => navigate('/inputpage')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Shirt size={24} />
          <span>코디</span>
        </motion.button>
        <motion.button 
          className={`nav-item ${currentLocation.pathname === '/mypage' ? 'active' : ''}`}
          onClick={() => navigate('/mypage')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <User size={24} />
          <span>마이페이지</span>
        </motion.button>
      </motion.nav>
    </motion.div>
  );
}

export default InputPage;
