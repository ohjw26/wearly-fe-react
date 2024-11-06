import './App.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import RecommendationPage from './RecommendationPage';
import NaverCallback from './NaverCallback';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Login from './Login';
import KakaoRedirect from './KakaoRedirect';
import HomePage from './HomePage';
import MyPage from './MyPage';

function App() {
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [isAuthenticated, setIsAuthenticated] = useState(!!sessionStorage.getItem("jwt"));
  const [user, setUser] = useState(null);

  // 현재 위치 정보(Geolocation)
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

  // 카카오 JWT 인증 상태 업데이트
  useEffect(() => {
    const updateAuthStatus = () => {
      setIsAuthenticated(!!sessionStorage.getItem("jwt"));
    };
    
    window.addEventListener("jwt-update", updateAuthStatus);  // JWT가 변경될 때마다 updateAuthStatus 호출
    
    return () => {
      window.removeEventListener("jwt-update", updateAuthStatus);
    };
  }, []);

  // 네이버 세션 인증 상태 확인
  useEffect(() => {
    axios.get('http://localhost:8081/auth/status', { withCredentials: true })
      .then(response => {
        console.log("세션 확인 응답:", response.data);
        if (response.data && response.data.naverId) { // naverId로 유효성 확인
          setIsAuthenticated(true);  // 세션 인증 상태 설정
          setUser(response.data);    // 사용자 정보 설정
        } else {
          setIsAuthenticated(false);
          console.log("로그인되지 않은 상태입니다.");
        }
      })
      .catch(error => {
        setIsAuthenticated(false);
        console.error("세션 확인 실패:", error);
      });
  }, []);
  

  return (
    <GoogleOAuthProvider clientId="99392649641-0tqkt82asutqmco6eehl39arpc1ef9o2.apps.googleusercontent.com">
      <Router>
        <Routes>
          {!isAuthenticated ? (
            <Route path="/" element={<Login />} />
          ) : (
            <Route path="/" element={<HomePage location={location} user={user} />} />
          )}
          <Route path="/recommendation" element={<RecommendationPage location={location} />} />
          <Route path="/oauth/kakao" element={<KakaoRedirect />} />
          <Route path="/auth/naver/callback" element={<NaverCallback setIsAuthenticated={setIsAuthenticated} />} />
          <Route path="/mypage" element={<MyPage />} />
        </Routes>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;

