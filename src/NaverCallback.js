import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const NaverCallback = ({ setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('code');
    const state = queryParams.get('state');

    if (code && state) {
      axios.post('http://localhost:8081/auth/naver/callback', { code, state })
        .then(response => {
          const data = response.data;
          if (data.success) {
            setUser(data.user); // 사용자 정보 설정
            navigate('/'); // 로그인 성공 시 메인 페이지로 이동
          } else {
            console.error("로그인 실패:", data);
          }
        })
        .catch(error => console.error("인증 요청 실패:", error));
    } else {
      console.error("인증 코드 또는 상태 값이 누락되었습니다.");
    }
  }, [location, navigate, setUser]);

  return <div>네이버 로그인 중입니다. 잠시만 기다려 주세요...</div>;
};

export default NaverCallback;
