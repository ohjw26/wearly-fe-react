import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Weather from './Weather';
import './RecommendationPage.css';

function RecommendationPage({ location }) {
  const [weatherData, setWeatherData] = useState(null); 
  const [response, setResponse] = useState(''); 
  const [prompt, setPrompt] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  useEffect(() => {
    if (weatherData) {
      const generatedPrompt = `오늘의 날씨는 ${weatherData.weather[0].description}이고 온도는 ${weatherData.main.temp}°C입니다. 이 날씨에 맞는 코디를 추천해주세요.`;
      setPrompt(generatedPrompt);

      setLoading(true); 
      setError(null);

      // Spring 서버로 요청을 보냄
      axios
        .get('http://localhost:8081/ask', {
          params: { prompt: generatedPrompt } // 프롬프트
        })
        .then((response) => {
          console.log('서버로부터 받은 응답:', response.data); 
          setResponse(response.data); 
          setLoading(false); 
        })
        .catch((error) => {
          setError('OpenAI API 요청 실패: ' + error.message);
          setLoading(false); 
        });
    }
  }, [weatherData]); // weatherData가 업데이트될 때마다 실행

  return (
    <div>
      <h2>코디 추천 페이지</h2>

      {location.latitude && location.longitude ? (
        <Weather location={location} onWeatherData={setWeatherData} displayWeather={false} />
      ) : (
        <p>위치 정보를 가져오는 중...</p>
      )}

      {prompt && (
        <div>
          <h3>OpenAI에 전송된 프롬프트:</h3>
          <p>{prompt}</p> 
        </div>
      )}

      {/* 로딩중 표시 */}
      {loading ? (  
        <div className="spinner"></div> 
      ) : error ? (
        <p>{error}</p>
      ) : (
        response && response.choices && response.choices.length > 0 && (
          <div>
            <h3>OpenAI 응답:</h3>
            <p>{response.choices[0]?.message?.content || '추천된 텍스트가 없습니다.'}</p>
          </div>
        )
      )}
    </div>
  );
}

export default RecommendationPage;
