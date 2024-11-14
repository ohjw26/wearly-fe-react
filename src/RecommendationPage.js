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
  const [user, setUser] = useState(null);

  // 사용자 데이터 가져오기
  useEffect(() => {
    axios.get('http://localhost:8081/auth/status', { withCredentials: true })
      .then(response => {
        setUser(response.data);
      })
      .catch(error => {
        console.error("사용자 데이터 가져오기 실패:", error);
      });
  }, []);

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  useEffect(() => {
    if (weatherData) {
      console.log(weatherData);
      
      const generatedPrompt = `지금부터 당신은 최신 패션 트렌드에 대해서 식견이 넓은 패션 전문가입니다. \n
                                나는 키가 ${user.height} 이고, 몸무게가 ${user.weight}인 ${user.age}세 ${user.gender}이고 좋아하는 패션 스타일은 ${user.style} 입니다. \n
                                그리고 오늘의 날씨는 ${weatherData.description}이고 온도는 ${weatherData.temp}°C입니다. \n
                                알려준 나의 정보와 날씨 정보를 바탕으로 날씨에 맞는 옷차림을 마련하려고 합니다.\n
                                나는 주어진 날씨에 어떤 옷을 입어야할 지 모르겠습니다.\n
                                나에게 이 날씨에 알맞는 코디를 추천해주세요.\n
                                추천은 아우터, 상의, 하의, 패션 잡화, 아이템, 추천 이유와 해당 아이템에 대한 설명 별로 카테고리를 나누어서 다음과 같이 json 형식으로 추천해주세요. \n
                                {\n
                                  \t "아우터": "색상 핏 아이템 이름",\n
                                  \t "상의": "색상 핏 아이템 이름",\n
                                  \t "하의": "색상 핏 아이템 이름",\n
                                  \t "패션 잡화": "추천된 패션잡화",\n
                                  \t "아이템": "추천된 아이템",\n
                                  \t "추천 이유와 설명": "각 아이템 별 추천 이유와 설명",\n
                                }\n   
                                추천을 해줄 때에는 색상, 핏, 아이템 이름에 해당하는 요소를 순서대로 기입해주세요.\n
                                여기서 패션 소품이란 모자, 비니, 스카프, 크로스백, 운동화, 플랫슈즈, 부츠, 슬리퍼, 스니커즈, 하이힐 등과 같이 날씨나 스타일별로 포인트를 줄 수 있는 소품을 말하고,\n
                                아이템은 양산, 우산, 마스크, 텀블러, 머리끈, 메이크업 파우치, 선글라스 등과 같이 날씨에 따라 챙기면 좋을 법한 물건들을 말해요. \n
                                패션 소품과 아이템은 강수량, 미세 먼지 농도, 자외선, 강설량, 미세먼지, 초미세먼지 등의 정보를 이용해서 추천해주세요.\n
                                추천 이유와 설명에는 어떤 날씨적 특징 때문에 혹은 스타일적 특징 때문에 해당 아이템을 추천했는지에 대한 이유가 반드시 포함되어야 하고 \n
                                아이템이 코디에서 혹은 날씨에서 어떤 역할을 하는 지에 대한 설명이 들어가야 합니다. \n
                                추천을 해줄 때의 어조는 경쾌하고 친절하게 하지만 예의바른 어조로 추천해줬으면 좋겠습니다.`;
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
  }, [weatherData]); 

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
