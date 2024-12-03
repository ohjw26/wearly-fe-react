import './Login.css'
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import kakaoLoginButtonIcon from "./assets/kakao_login_large_narrow.png";
import naverLoginButton from "./assets/naver_login_button.png";
import googleLoginButton from "./assets/Google_login_button.png";
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const Login = ({ setUser }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const loadingIcon = <LoadingOutlined style={{ fontSize: 48 }} spin />;

  // naver
  const NAVER_CLIENT_ID = "sV4OHlhxdW9yCIWhRVnn";
  const NAVER_CALLBACK_URL = "http://localhost:8081/auth/naver/callback";

  const handleHomeClick = () => {
    navigate('/');
  };

  const handleNaverLogin = () => {
    setLoading(true);
    const state = Math.random().toString(36).substr(2, 11); // CSRF 방지용 state 값 생성
    const naverAuthUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${NAVER_CLIENT_ID}&redirect_uri=${encodeURIComponent(NAVER_CALLBACK_URL)}&state=${state}`;
    window.location.href = naverAuthUrl;
    setLoading(false);
  };

  // kakao
  const K_REST_API_KEY = "a5642d85cc4c43a09ed3456818c62556";
  const K_REDIRECT_URI = `http://localhost:3000/oauth/kakao`;

  const handleKakaoLogin = () => {
    setLoading(true);
    const kakaoURL = `https://kauth.kakao.com/oauth/authorize?client_id=${K_REST_API_KEY}&redirect_uri=${K_REDIRECT_URI}&response_type=code`;
    window.location.href = kakaoURL;
    setLoading(false);
  };

  // google
  const GOOGLE_CLIENT_ID = "315733235226-foap63h25uvsv8pd37taroedclc5uleh.apps.googleusercontent.com";
  const GOOGLE_REDIRECT_URI = "http://localhost:8081/auth/google/callback";

  const handleGoogleLogin = () => {
    setLoading(true);
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}&scope=profile email&access_type=offline`;
    window.location.href = googleAuthUrl;
    setLoading(false);
  };

  // if (loading) {
  //   return (
  //     <div className="loading">
  //       <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
  //     </div>
  //   );
  // }

  return (
    <div className="app-container">
      <div className="background-pattern"></div>
      <header className="top-bar">
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </header>
      
      <main className="login-container">
        <div className="login-card">
          <div className="card-header">
            <h2 className="card-title">Welcome to Wearly</h2>
            <p className="card-description">당신만의 스타일을 찾아보세요</p>
          </div>
          
          <div className="card-content">
            <div className="login-buttons">
              <button className="social-login-button google-button" onClick={handleGoogleLogin}>
                <img src={googleLoginButton} alt="Google Login" />
                <div className="button-overlay"></div>
              </button>
              
              <button className="social-login-button kakao-button" onClick={handleKakaoLogin}>
                <img src={kakaoLoginButtonIcon} alt="Kakao Login" />
                <div className="button-overlay"></div>
              </button>
              
              <button className="social-login-button naver-button" onClick={handleNaverLogin}>
                <img src={naverLoginButton} alt="Naver Login" />
                <div className="button-overlay"></div>
              </button>
            </div>
          </div>
          
          <div className="card-footer">
            <p className="footer-text">로그인하여 맞춤형 스타일 추천을 받아보세요</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
