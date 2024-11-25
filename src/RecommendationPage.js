import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import Weather from "./Weather";
import "./RecommendationPage.css";

function RecommendationPage({ location }) {
  const { state } = useLocation();
  const [customDate, setCustomDate] = useState(state?.customDate || "");
  const [customLocation, setCustomLocation] = useState(state?.customLocation || "");
  const [addressName, setAddressName] = useState(state?.addressName || "");
  const [weatherData, setWeatherData] = useState(null);
  const [response, setResponse] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [images, setImages] = useState({});

  // 사용자 데이터 가져오기
  useEffect(() => {
    axios
      .get("/auth/status", { withCredentials: true })
      .then((response) => {
        setUser(response.data);
      })
      .catch((error) => {
        console.error("사용자 데이터 가져오기 실패:", error);
      });
  }, []);

  //위치 확인
  useEffect(() => {
    console.log("Received customLocation:", customLocation); 
  }, [customLocation]);

  //
  useEffect(() => {
    if (customLocation.latitude && customLocation.longitude) {
      const fetchWeatherData = async () => {
        try {
          const API_KEY = "c3e031b3ed33b62d44e256b945b8cae8";
          const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${customLocation.latitude}&lon=${customLocation.longitude}&exclude=minutely,hourly,alerts&appid=${API_KEY}&units=metric`;
          const airPollutionUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${customLocation.latitude}&lon=${customLocation.longitude}&appid=${API_KEY}`;

          const [oneCallResponse, airPollutionResponse] = await Promise.all([
            axios.get(oneCallUrl),
            axios.get(airPollutionUrl),
          ]);
  
          const oneCall = oneCallResponse.data;
          const airPollution = airPollutionResponse.data.list[0].components;
  
          const selectedDate = new Date(customDate).setHours(0, 0, 0, 0); // Local Date
          const matchingWeather = oneCall.daily.find((day) => {
          const forecastDate = new Date(day.dt * 1000).setHours(0, 0, 0, 0); // Convert UTC to Local Date
          return forecastDate === selectedDate;
        });

  
          if (matchingWeather) {
            setWeatherData({
              description: matchingWeather.weather[0].description,
              temp: matchingWeather.temp.day,
              tempMax: matchingWeather.temp.max,
              tempMin: matchingWeather.temp.min,
              humidity: matchingWeather.humidity,
              windSpeed: matchingWeather.wind_speed,
              rain: matchingWeather.rain || 0,
              snow: matchingWeather.snow || 0,
              uvi: matchingWeather.uvi || "데이터 없음",
              airPollution: {
                pm10: airPollution.pm10 || "데이터 없음",
                pm2_5: airPollution.pm2_5 || "데이터 없음",
              },
            });
          } else {
            setError("입력한 날짜에 대한 날씨 데이터를 찾을 수 없습니다.");
          }
  
          setLoading(false);
        } catch (error) {
          console.error("날씨 데이터 가져오기 실패:", error);
          setError("날씨 데이터를 가져오는 데 실패했습니다.");
          setLoading(false);
        }
      };
  
      fetchWeatherData();
    }
  }, [customLocation, customDate]);

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  useEffect(() => {
    if (weatherData && user) {
      console.log(weatherData);

      const generatedPrompt = `지금부터 당신은 최신 패션 트렌드에 대해서 식견이 넓은 패션 전문가입니다. \n
                                나는 키가 ${user.height} 이고, 몸무게가 ${user.weight}인 ${user.age}세 ${user.gender}이고 좋아하는 패션 스타일은 ${user.style} 입니다. \n
                                그리고 오늘의 날씨는 ${weatherData.description}이고 온도는 ${weatherData.temp}°C, 최고 기온은 ${weatherData.tempMax}°C, 최저 기온은 ${weatherData.tempMin}°C입니다. \n
                                습도는 ${weatherData.humidity}%이고 풍속은 ${weatherData.windSpeed}m/s, 자외선 지수는 ${weatherData.uvi}, 미세먼지 농도는 ${weatherData.airPollution.pm10}µg/m³, 초미세먼지 농도는 ${weatherData.airPollution.pm2_5}µg/m³입니다.\n
                                강수량은 ${weatherData.rain}mm, 강설량은 ${weatherData.snow}mm입니다.\n
                                알려준 나의 정보와 날씨 정보를 바탕으로 날씨에 맞는 옷차림을 마련하려고 합니다.\n
                                나에게 이 날씨에 알맞는 코디를 추천해주세요.\n
                                추천은 아우터, 상의, 하의, 패션잡화, 아이템, 추천 이유와 해당 아이템에 대한 설명 별로 카테고리를 나누어서 다음과 같이 json 형식으로 추천해주세요. \n
                                {\n
                                  \t "아우터": "색상 핏 아이템 이름",\n
                                  \t "상의": "색상 핏 아이템 이름",\n
                                  \t "하의": "색상 핏 아이템 이름",\n
                                  \t "패션잡화": "추천된 패션잡화",\n
                                  \t "아이템": "추천된 아이템",\n
                                  \t "추천 이유와 설명": "각 아이템 별 추천 이유와 설명",\n
                                }\n   
                                추천을 해줄 때에는 색상, 핏, 아이템 이름에 해당하는 요소를 순서대로 기입해주세요.\n
                                여기서 패션잡화이란 모자, 비니, 스카프, 크로스백, 운동화, 플랫슈즈, 부츠, 슬리퍼, 스니커즈, 하이힐 등과 같이 날씨나 스타일별로 포인트를 줄 수 있는 소품을 말하고,\n
                                아이템은 양산, 우산, 마스크, 텀블러, 머리끈, 메이크업 파우치, 선글라스 등과 같이 날씨에 따라 챙기면 좋을 법한 물건들을 말해요. \n
                                패션잡화와 아이템은 강수량, 미세 먼지 농도, 자외선, 강설량, 미세먼지, 초미세먼지 등의 정보를 이용해서 추천해주세요.\n
                                추천 이유와 설명에는 어떤 날씨적 특징 때문에 혹은 스타일적 특징 때문에 해당 아이템을 추천했는지에 대한 이유가 반드시 포함되어야 하고 \n
                                아이템이 코디에서 혹은 날씨에서 어떤 역할을 하는 지에 대한 설명이 들어가야 합니다. \n
                                추천을 해줄 때의 어조는 경쾌하고 친절하게 하지만 예의바른 어조로 추천해줬으면 좋겠습니다.`;
      setPrompt(generatedPrompt);

      setLoading(true);
      setError(null);

      // Spring 서버로 요청을 보냄
      axios
        .get("/ask", {
          params: { prompt: generatedPrompt },
        })
        .then((response) => {
          console.log("서버로부터 받은 응답:", response.data);

          const content = response.data.choices[0].message.content;
          try {
            const recommendations = JSON.parse(content);
            console.log("추천 데이터:", recommendations); 
            fetchImagesForRecommendations(recommendations);
          } catch (error) {
            console.error("추천 데이터 파싱 오류:", error);
          }
          setResponse(response.data);
          setLoading(false);
        })
        .catch((error) => {
          setError("OpenAI API 요청 실패: " + error.message);
          setLoading(false);
        });
    }
  }, [weatherData, user]);

  const fetchImagesForRecommendations = async (recommendations) => {
    const newImages = {};

    const fetchImage = async (category, keyword) => {
      if (!keyword) {
        console.error(`${category}에 대한 키워드가 없습니다.`);
        return;
      }
      try {
        const res = await axios.get(`/images`, {
          params: { keyword },
          withCredentials: true,
        });
        newImages[category] = res.data[0];
      } catch (error) {
        console.error(`${category} 이미지 가져오기 실패:`, error);
      }
    };

    await Promise.all([
      fetchImage("아우터", recommendations.아우터),
      fetchImage("상의", recommendations.상의),
      fetchImage("하의", recommendations.하의),
      fetchImage("패션잡화", recommendations.패션잡화),
      fetchImage("아이템", recommendations.아이템),
    ]);

    setImages(newImages);
  };

  return (
    <div>
      {/* 날씨 정보 표시 */}
      {weatherData ? (
        <div className="recommendation-weather-info">
          <h3 className="recommendation-weather-title">
            {customDate || new Date().toLocaleDateString()} {addressName || weatherData.name}의 날씨
          </h3>
          <div className="recommendation-weather-row">
            
            <div className="recommendation-weather-left">
            <p><strong>지역:</strong> {addressName || weatherData.name}</p>
              <p><strong>날씨:</strong> {weatherData.description}</p>
              <p><strong>현재 온도:</strong> {weatherData.temp}°C</p>
              <p><strong>최고 기온:</strong> {weatherData.tempMax}°C</p>
              <p><strong>최저 기온:</strong> {weatherData.tempMin}°C</p>
            </div>
            
            <div className="recommendation-weather-right">
              <p><strong>습도:</strong> {weatherData.humidity}%</p>
              <p><strong>풍속:</strong> {weatherData.windSpeed} m/s</p>
              <p><strong>자외선 지수:</strong> {weatherData.uvi}</p>
              <p><strong>미세먼지:</strong> {weatherData.airPollution.pm10} µg/m³</p>
              <p><strong>초미세먼지:</strong> {weatherData.airPollution.pm2_5} µg/m³</p>
            </div>
          </div>
        </div>
      ) : (
        location.latitude && location.longitude ? (
          <Weather
            location={location}
            onWeatherData={setWeatherData}
            displayWeather={false}
          />
        ) : (
          <p>위치 정보를 가져오는 중...</p>
        )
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
        response &&
        response.choices &&
        response.choices.length > 0 && (
          <div>
            <h3>OpenAI 응답:</h3>
            <p>{response.choices[0]?.message?.content || "추천된 텍스트가 없습니다."}</p>
          </div>
        )
      )}

      {/* 코디 추천 이미지 표시 */}
      <div className="recommendation-images">
        <h3>추천된 코디 이미지</h3>
        {Object.entries(images).map(([category, url]) => (
          <div key={category}>
            <h4>{category}</h4>
            {url ? (
              <img
                src={url}
                alt={`${category} 이미지`}
                style={{ width: "150px", height: "150px" }}
              />
            ) : (
              <p>이미지를 가져오지 못했습니다.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecommendationPage;
