import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useLoading } from './LoadingContext';
import GlobalLoading from './GlobalLoading';

const GoogleCallback = ({ setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { setLoading } = useLoading();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const code = queryParams.get('code');

    if (code) {
      setLoading(true);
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
          console.error('Google 인증 요청 실패:', error)
          .finally(() => setLoading(false));
        });
    } else {
      console.error('Google 인증 코드가 누락되었습니다.');
    }
  }, [location, navigate, setUser]);

  return <GlobalLoading />;
};

export default GoogleCallback;
