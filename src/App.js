import './App.css';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import RecommendationPage from './RecommendationPage';
import NaverCallback from './NaverCallback';
import GoogleCallback from './GoogleCallback';
import Login from './Login';
import KakaoRedirect from './KakaoRedirect';
import HomePage from './HomePage';
import MyPage from './MyPage';
import RecommendationRecord from './RecommendationRecord';
import InputPage from './InputPage';
import { LoadingProvider } from './LoadingContext';
import GlobalLoading from './GlobalLoading.js';
import 'antd/dist/reset.css'; 
import KakaoCallback from './KakaoCallback.js';


function App() {
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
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

  // 세션 인증 상태 확인
  useEffect(() => {
    console.log("세션 인증 상태 확인 시작");
    axios.get('/auth/status', { withCredentials: true })
      .then(response => {
        if (response.status === 200) {
          console.log("인증된 사용자:", response.data);
          setIsAuthenticated(true);
          setUser(response.data);
        } else {
          console.log("로그인되지 않은 상태");
          setIsAuthenticated(false);
        }
      })
      .catch(error => {
        if (error.response && error.response.status === 401) {
          console.log("로그인되지 않은 상태 (401 Unauthorized)");
          setIsAuthenticated(false);
        } else {
          console.error("세션 확인 실패:", error);
        }
      })
      .finally(() => {
        console.log("세션 확인 완료, 로딩 상태 해제");
        setLoading(false);
      });
  }, []);

  return (
    <LoadingProvider>
      <Router>
        <GlobalLoading />
        {!loading && (
          <Routes>
            <Route path="/" element={isAuthenticated ? <HomePage location={location} user={user} /> : <Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/recommendation" element={isAuthenticated ? <RecommendationPage location={location} /> : <Navigate to="/login" />} />
            <Route path="/oauth/kakao" element={<KakaoCallback setUser={setUser} />} />
            <Route path="/auth/naver/callback" element={<NaverCallback setIsAuthenticated={setIsAuthenticated} />} />
            <Route path="/auth/google/callback" element={<GoogleCallback setUser={setUser} />} />
            <Route path="/mypage" element={isAuthenticated ? <MyPage /> : <Navigate to="/login" />} />
            <Route path="/inputpage" element={<InputPage />} />
            <Route path="/recommendations" element={<RecommendationRecord />} />
          </Routes>
        )}
      </Router>
    </LoadingProvider>
  );
  
}

export default App;
