<<<<<<< HEAD
=======

>>>>>>> fe357b3d7a883fce83fdde8cab99c2c6a9b516d2
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const KakaoCallback = ({ setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('code');

    if (code) {
      axios.get(`/auth/kakao/callback?code=${code}`)
        .then(response => {
          const data = response.data;
          if (data.success) {
<<<<<<< HEAD
            setUser(data.user); 
            navigate('/'); 
=======
            setUser(data.user); // 사용자 정보 설정
            navigate('/'); // 로그인 성공 시 메인 페이지로 이동
>>>>>>> fe357b3d7a883fce83fdde8cab99c2c6a9b516d2
          } else {
            console.error("로그인 실패:", data);
          }
        })
        .catch(error => console.error("인증 요청 실패:", error));
    } else {
      console.error("인증 코드가 누락되었습니다.");
    }
  }, [location, navigate, setUser]);

  return <div>카카오 로그인 중입니다. 잠시만 기다려 주세요...</div>;
};

export default KakaoCallback;
