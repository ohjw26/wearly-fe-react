import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const GoogleCallback = ({ setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('code');

    if (code) {
      axios
        .get(`/auth/google/callback?code=${code}`, { withCredentials: true }) 
        .then((response) => {
          const data = response.data;
          if (data.status === 'success') {
            setUser(data.user);
            navigate('/'); 
          } else {
            console.error('Google 로그인 실패:', data.message);
          }
        })
        .catch((error) => {
          console.error('Google 인증 요청 실패:', error);
        });
    } else {
      console.error('Google 인증 코드가 누락되었습니다.');
    }
  }, [location, navigate, setUser]);

  return <div>Google 로그인 중입니다. 잠시만 기다려 주세요...</div>;
};

export default GoogleCallback;
