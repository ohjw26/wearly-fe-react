import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Weather from './Weather'; // Weather 컴포넌트를 불러옴

function RecommendationPage() {
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [weatherData, setWeatherData] = useState(null); // 날씨 데이터를 저장할 상태
  const [response, setResponse] = useState(''); // OpenAI 응답 상태
  const [prompt, setPrompt] = useState(''); // 프롬프트 상태
  const [loading, setLoading] = useState(false); // 로딩 상태
  const [error, setError] = useState(null); // 에러 상태

  // 컴포넌트가 처음 렌더링될 때 위치 정보 가져오기
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
        },
        (error) => {
          console.error('위치 정보를 가져오는 데 실패했습니다.', error);
        }
      );
    } else {
      console.error('Geolocation을 지원하지 않는 브라우저입니다.');
    }
  }, []);

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  useEffect(() => {
    if (weatherData) {
      const generatedPrompt = `오늘의 날씨는 ${weatherData.weather[0].description}이고 온도는 ${weatherData.main.temp}°C입니다. 이 날씨에 맞는 코디를 추천해주세요.`;
      setPrompt(generatedPrompt); // 생성된 프롬프트를 상태로 저장

      setLoading(true);
      setError(null); // 에러 초기화

      // Spring 서버로 요청을 보냄
      axios
        .get('http://localhost:8081/ask', {
          params: { prompt: generatedPrompt } // 프롬프트 설정
        })
        .then((response) => {
          console.log('서버로부터 받은 응답:', response.data); // 응답 데이터를 콘솔에 출력
          setResponse(response.data); // 응답 저장
          setLoading(false); // 로딩 종료
        })
        .catch((error) => {
          setError('OpenAI API 요청 실패: ' + error.message);
          setLoading(false); // 로딩 종료
        });
    }
  }, [weatherData]); // weatherData가 업데이트될 때마다 실행

  return (
    <div>
      <h2>코디 추천 페이지</h2>

      {/* Weather 컴포넌트를 호출하고 날씨 데이터를 받아옴 */}
      <Weather location={location} onWeatherData={setWeatherData} displayWeather={false} />


      {prompt && (
        <div>
          <h3>OpenAI에 전송된 프롬프트:</h3>
          <p>{prompt}</p> 
        </div>
      )}

      {loading && <p>추천을 불러오는 중...</p>}
      {error && <p>{error}</p>}

      {response && response.choices && response.choices.length > 0 && (
        <div>
          <h3>OpenAI 응답:</h3>
          <p>{response.choices[0]?.message?.content || '추천된 텍스트가 없습니다.'}</p>
        </div>
      )}
    </div>
  );
}

export default RecommendationPage;