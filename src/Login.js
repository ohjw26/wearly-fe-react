import React from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import kakaoLoginButtonIcon from "./assets/kakao_login_large_narrow.png";
import naverLoginButton from "./assets/naver_login_button.png";
import googleLoginButton from "./assets/web_light_sq_SI@1x.png";

const Login = ({ setUser }) => {
  // naver
  const NAVER_CLIENT_ID = "sV4OHlhxdW9yCIWhRVnn";
  const NAVER_CALLBACK_URL = "http://localhost:8081/auth/naver/callback";

  const handleNaverLogin = () => {
    const state = Math.random().toString(36).substr(2, 11); // CSRF 방지용 state 값 생성
    const naverAuthUrl = `https://nid.naver.com/oauth2.0/authorize?response_type=code&client_id=${NAVER_CLIENT_ID}&redirect_uri=${encodeURIComponent(NAVER_CALLBACK_URL)}&state=${state}`;
    window.location.href = naverAuthUrl;
  };

  // kakao
  const K_REST_API_KEY = "a5642d85cc4c43a09ed3456818c62556";
  const K_REDIRECT_URI = `http://localhost:3000/oauth/kakao`;
  const kakaoURL = `https://kauth.kakao.com/oauth/authorize?client_id=${K_REST_API_KEY}&redirect_uri=${K_REDIRECT_URI}&response_type=code`;

  const handleKakaoLogin = () => {
    console.log("Kakao REST API Key:", K_REST_API_KEY);
    window.location.href = kakaoURL;
  };

  // google
  const GOOGLE_CLIENT_ID = "315733235226-foap63h25uvsv8pd37taroedclc5uleh.apps.googleusercontent.com";
  const GOOGLE_REDIRECT_URI = "http://localhost:8081/auth/google/callback";

  const handleGoogleLogin = () => {
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}&scope=profile email&access_type=offline`;
    window.location.href = googleAuthUrl;
  };

  return (
    <div className="login-container">
      <h2>소셜 로그인</h2>
      <p>소셜 계정으로 간편하게 로그인하세요.</p>

      <div className="social-login-section">
        {/* 구글 로그인 버튼 */}
        <img
          src={googleLoginButton}
          alt="구글 로그인 버튼"
          onClick={handleGoogleLogin}
          className="google-login-image"
        />

        {/* 카카오 로그인 버튼 */}
        <img
          src={kakaoLoginButtonIcon}
          alt="카카오 로그인 버튼"
          onClick={handleKakaoLogin}
          className="kakao-login-image"
        />

        {/* 네이버 로그인 버튼 */}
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
