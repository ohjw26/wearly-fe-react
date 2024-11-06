import React, { useEffect } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import kakaoLoginButtonIcon from './assets/kakao_login_large_narrow.png';
import naverLoginButton from './assets/naver_login_button.png'; 



const Login = ({ setUser }) => { 
  //Naver
  const NAVER_CLIENT_ID = "sV4OHlhxdW9yCIWhRVnn"; 
  const CALLBACK_URL = "http://localhost:8081/auth/naver/callback"; 

  const handleNaverLogin = () => {
    const state = Math.random().toString(36).substr(2, 11); // CSRF 방지용 state 값 생성
    const naverAuthUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${NAVER_CLIENT_ID}&redirect_uri=${encodeURIComponent(CALLBACK_URL)}&state=${state}`;
    window.location.href = naverAuthUrl; 
  };

  //kakao
  const K_REST_API_KEY = "a5642d85cc4c43a09ed3456818c62556";
  const K_REDIRECT_URI = `http://localhost:3000/oauth/kakao`;
  const kakaoURL = `https://kauth.kakao.com/oauth/authorize?client_id=${K_REST_API_KEY}&redirect_uri=${K_REDIRECT_URI}&response_type=code`;

  const handleKakaoLogin = () => {
    console.log("Kakao REST API Key:", K_REST_API_KEY); 
    window.location.href = kakaoURL;
  };

  return (
    <div className="login-container">
      <h2>소셜 로그인</h2>
      <p>소셜 계정으로 간편하게 로그인하세요.</p>

      <div className="social-login-section">
        
      <div style={{ display: 'flex', justifyContent: 'center' }}>
      <GoogleLogin
        onSuccess={(response) => console.log("Google 로그인 성공:", response)}
        onError={() => console.error("Google 로그인 실패")}
      />
      </div>
        
        {/* 카카오 로그인 버튼 */}
        <img 
          src={kakaoLoginButtonIcon} 
          alt="카카오 로그인 버튼" 
          onClick={handleKakaoLogin}
          className="kakao-login-image"
        />

        {/* 네이버 로그인 버튼 (이미지 버튼) */}
        <img 
          src={naverLoginButton} 
          alt="네이버 로그인 버튼" 
          onClick={handleNaverLogin}
          className="naver-login-image"
        />
      </div>

    </div>
  );
};

export default Login;
