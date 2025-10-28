import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Spin } from "antd";
import axios from "axios";
import Weather from "./Weather";
import "./RecommendationPage.css";
import colors from './colors.json';
import gender from './gender.json';
import { ChevronRight, Home, Shirt, User } from 'lucide-react';
import { useLoading } from './LoadingContext';
import GlobalLoading from './GlobalLoading';
import { 
  WiDaySunny, 
  WiNightClear, 
  WiDayCloudy, 
  WiNightAltCloudy, 
  WiCloud, 
  WiCloudy, 
  WiRain, 
  WiDayRain, 
  WiNightAltRain, 
  WiThunderstorm, 
  WiSnow, 
  WiDaySnow, 
  WiNightAltSnow, 
  WiFog,
  WiHumidity, 
  WiStrongWind, 
  WiSunrise, 
  WiDust,
  WiThermometer,
  WiMoonAltWaxingCrescent4
} from 'react-icons/wi';
import { FaTemperatureHigh, FaTshirt, FaShoePrints, FaHatWizard } from "react-icons/fa";
import { RiSurgicalMaskFill, RiMistFill } from "react-icons/ri";

const WeatherCard = ({ weatherData, addressName, customDate }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekDay = new Intl.DateTimeFormat('ko-KR', { weekday: 'long' }).format(date);
    return `${year}년 ${month}월 ${day}일 ${weekDay}`;
  };

  // const getAirQualityColor = (value) => {
  //   if (value > 50) return 'danger';
  //   if (value > 30) return 'warning';
  //   return '';
  // };

  const getSeverityColor = (value, type) => {
    if (type === 'uv') {
      if (value <= 2) return 'green';
      if (value <= 5) return '#FFD700';
      if (value <= 7) return 'orange';
      return 'red';
    } else if (type === 'pm10' || type === 'pm2_5') {
      if (value <= 15) return 'green';
      if (value <= 35) return '#FFD700';
      if (value <= 75) return 'orange';
      return 'red';
    }
  };

  return (
    <div className="weather-card">
      <h2 className="weather-location">{addressName}</h2>
      <div className="weather-date">
        {formatDate(customDate || new Date())}
      </div>
      
      <div className="weather-main">
        <div className="weather-temp-main">
          {Math.round(weatherData.temp)}°C
        </div>
        <div className="weather-desc">
          <WiMoonAltWaxingCrescent4 />
          {weatherData.description}
        </div>
      </div>

      <div className="weather-info">
        <div className="weather-row">
          <div className="weather-icon">
            <WiThermometer />
          </div>
          <span className="weather-label">체감온도</span>
          <span className="weather-value">{Math.round(weatherData.temp)}°C</span>
        </div>

        <div className="weather-row">
          <div className="weather-icon">
            <WiHumidity />
          </div>
          <span className="weather-label">습도</span>
          <span className="weather-value" >{weatherData.humidity}%</span>
        </div>

        <div className="weather-row">
          <div className="weather-icon">
            <WiStrongWind />
          </div>
          <span className="weather-label">풍속</span>
          <span className="weather-value">{weatherData.windSpeed} m/s</span>
        </div>

        <div className="weather-row">
          <div className="weather-icon">
            <WiDaySunny />
          </div>
          <span className="weather-label">자외선</span>
          <span className="weather-value" style={{ color: `${getSeverityColor(weatherData.uvi, "uv")} !important` }}>{weatherData.uvi}</span>
        </div>

        <div className="weather-row">
          <div className="weather-icon">
            <RiSurgicalMaskFill />
          </div>
          <span className="weather-label">미세먼지</span>
          <span className="weather-value" style={{ color: `${getSeverityColor(weatherData.airPollution?.pm10, "pm10")} !important` }} >
            {weatherData.airPollution.pm10}
          </span>
        </div>

        <div className="weather-row">
          <div className="weather-icon">
            <RiMistFill />
          </div>
          <span className="weather-label">초미세먼지</span>
          <span className="weather-value" style={{ color: `${getSeverityColor(weatherData.airPollutionData?.pm2_5, "pm2_5")} !important` }} >
            {weatherData.airPollution.pm2_5}
          </span>
        </div>
      </div>
    </div>
  );
};

function RecommendationPage({ location }) {
  const navigate = useNavigate();
  const currentLocation = useLocation();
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
  const [uvi, setUvi] = useState(null);
  const [airPollutionData, setAirPollutionData] = useState(null);
  const availableColors = Object.keys(colors);
  const [recommendations, setRecommendations] = useState(null); 
  const additionalInfo = state?.additionalInfo || "";

  const handleMyPageClick = () => {
    navigate("/mypage");
  };

  const handleHomeClick = () => {
    navigate("/");
  };

  const extractJsonFromContent = (content) => {
    // JSON 데이터 추출
    const jsonMatch = content.match(/\{[\s\S]*\}/); // '{'로 시작해서 '}'로 끝나는 데이터 찾기
    if (jsonMatch) {
      return jsonMatch[0]; // JSON 문자열 반환
    }
    throw new Error("JSON 형식 데이터를 찾을 수 없습니다.");
  };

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
      console.log("Received addressName:", addressName);
      console.log("Received state:", state);
    }, [state, addressName]);
    
  
    //
    useEffect(() => {
      if (customLocation.latitude && customLocation.longitude) {
        const fetchWeatherData = async () => {
          try {
            const openWeatherApiKey = 'c3e031b3ed33b62d44e256b945b8cae8';
            const oneCallUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${customLocation.latitude}&lon=${customLocation.longitude}&exclude=minutely,hourly,alerts&appid=${openWeatherApiKey}&units=metric&lang=kr`;
            const airPollutionUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${customLocation.latitude}&lon=${customLocation.longitude}&appid=${openWeatherApiKey}`;
  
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

    const getWeatherEmoji = (weatherCode) => {
      const weatherMap = {
        '01d': '☀️', '01n': '🌙',
        '02d': '⛅', '02n': '☁️',
        '03d': '☁️', '03n': '☁️',
        '04d': '☁️', '04n': '☁️',
        '09d': '🌧️', '09n': '🌧️',
        '10d': '🌦️', '10n': '🌧️',
        '11d': '⛈️', '11n': '⛈️',
        '13d': '❄️', '13n': '❄️',
        '50d': '🌫️', '50n': '🌫️',
      };
      return weatherMap[weatherCode] || '🌈';
    };
    

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  const generatePrompt = (weatherData, user) => {
    const colorList = availableColors.join(", "); // 색상 목록을 문자열로 변환
    return `지금부터 당신은 최신 패션 트렌드에 대해서 식견이 넓은 패션 전문가입니다. \n
            나는 키가 ${user.height} 이고, 몸무게가 ${user.weight}인 ${user.age}세 ${user.gender}이고 좋아하는 패션 스타일은 ${user.style} 입니다. \n
            그리고 오늘의 날씨는 ${weatherData.description}이고 온도는 ${weatherData.temp}°C, 최고 기온은 ${weatherData.tempMax}°C, 최저 기온은 ${weatherData.tempMin}°C입니다. \n
            습도는 ${weatherData.humidity}%이고 풍속은 ${weatherData.windSpeed}m/s, 강수량은 ${weatherData.rain}mm, 강설량은 ${weatherData.snow}mm, 자외선 지수는 ${weatherData.uvi}, 미세먼지 농도는 ${weatherData.airPollution.pm10}µg/m³, 초미세먼지 농도는 ${weatherData.airPollution.pm2_5}µg/m³입니다.\n
            추가 입력사항으로 다음과 같은 내용이 제공되었습니다: "${additionalInfo}".\n
            알려준 나의 정보와 날씨 정보를 바탕으로 날씨에 맞는 옷차림을 마련하려고 합니다.\n
            나에게 이 날씨에 알맞는 코디를 추천해주세요.\n
            추천은 아우터, 상의, 하의, 패션잡화, 아이템, 추천 이유와 해당 아이템에 대한 설명 별로 카테고리를 나누어서 다음과 같이 json 형식으로 추천해주세요. \n
            {\n
              \t "아우터": {"색상: "컬러명", "아이템": "아이템명"},\n
              \t "상의": {"색상: "컬러명", "아이템": "아이템명"},\n
              \t "하의": {"색상: "컬러명", "아이템": "아이템명"},\n
              \t "패션잡화": {"색상: "컬러명", "아이템: "아이템명"},\n
              \t "추천 이유와 설명": "각 아이템 별 추천 이유와 설명",\n
            }\n   
            이때 아이템명에는 핏에 대한 정보 없이 아이템명만 입력해주세요.
            이때 색상은 반드시 다음 색상 목록 중에서만 선택해주세요: ${colorList}.
            아이템 추천 시 직관적인 아이템명으로 추천해주세요.
            추천 이유와 설명에는 어떤 날씨적 특징 때문에 혹은 스타일적 특징 때문에 해당 아이템을 추천했는지에 대한 이유가 반드시 포함되어야 하고 \n
            아이템이 코디에서 혹은 날씨에서 어떤 역할을 하는 지에 대한 설명이 들어가야 합니다. \n
            추천을 해줄 때의 어조는 경쾌하고 친절하게 하지만 예의바른 어조로 추천해줬으면 좋겠습니다.`;
  };

  // 날씨 데이터를 받아와서 OpenAI API에 요청
  useEffect(() => {
    if (weatherData && user) {
      console.log(weatherData);

      const generatedPrompt = generatePrompt(weatherData, user); // 프롬프트 생성
      setPrompt(generatedPrompt);

      setLoading(true);
      setError(null);

      // Spring 서버로 POST 요청을 보냄
      axios
  .get("/ask", {
    params: { prompt: generatedPrompt }, 
  })
  .then((response) => {
    console.log("서버로부터 받은 응답:", response.data);

    const content = response.data.choices[0].message.content;

    try {
      // JSON 데이터만 추출
      const jsonString = extractJsonFromContent(content);
      const parsedRecommendations = JSON.parse(jsonString);

      // 추천 데이터 상태 업데이트
      setRecommendations(parsedRecommendations);
      fetchImagesForRecommendations(parsedRecommendations);
      console.log("추천 데이터:", parsedRecommendations);
    } catch (error) {
      console.error("추천 데이터 파싱 오류:", error.message);
      console.log("응답 내용:", content); // 디버깅용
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

    // ***추천 데이터를 Record 테이블에 저장***
    const saveRecordToBackend = async (recommendations) => {
      try {
        const recordData = {
          platformId: user.platformId,
          location: addressName,
          weather: weatherData.description,
          humidity: weatherData.humidity, 
          windSpeed: weatherData.windSpeed, 
          uvIndex: weatherData.uvi, 
          fineDust: weatherData.airPollution.pm10, 
          outerwear: recommendations.아우터.아이템, 
          outercolor: recommendations.아우터.색상,
          tops: recommendations.상의.아이템,
          topscolor: recommendations.상의.색상,
          bottoms: recommendations.하의.아이템, 
          bottomscolor: recommendations.하의.색상,
          fashionAccessories: recommendations.패션잡화.아이템, 
          acccolor: recommendations.패션잡화.아이템.색상,
        };
  
        const response = await axios.post("/records/save", recordData, {
          withCredentials: true,
        });
        console.log("Record 저장 성공:", response.data);
      } catch (error) {
        console.error("Record 저장 실패:", error);
      }
    };
  
    //이미지 검색
    const fetchImagesForRecommendations = async (recommendations) => {
      const newImages = {};
    
      const fetchImage = async (category, colorName, keyword) => {
        if (!keyword) {
          console.error(`${category}에 대한 키워드가 없습니다.`);
          return;
        }
    
        // color.json에서 색상 값을 가져옴
        const colorValue = colorName ? colors[colorName] : null;
    
        // user의 gender 값으로 gender.json에서 값 가져옴
        const genderValue = user && user.gender ? gender[user.gender] : null;
    
        if (!colorValue || !genderValue) {
          console.error(`${category}에 대해 color 또는 gender 값이 없습니다.`);
          return;
        }
    
        try {
          const params = new URLSearchParams({
            color: colorValue, // color.json에서 가져온 색상 값
            keyword, // 추천된 아이템
            gender: genderValue, // gender.json에서 가져온 성별 값
          }).toString();
    
          const res = await axios.get(`/images?${params}`, { withCredentials: true });
    
          // 첫 번째 이미지 URL 저장
          newImages[category] = res.data[0];
        } catch (error) {
          console.error(`${category} 이미지 가져오기 실패:`, error);
        }
      };
    
      await Promise.all([
        fetchImage(
          "아우터",
          recommendations.아우터?.색상, 
          recommendations.아우터?.아이템 
        ),
        fetchImage(
          "상의",
          recommendations.상의?.색상,
          recommendations.상의?.아이템
        ),
        fetchImage(
          "하의",
          recommendations.하의?.색상,
          recommendations.하의?.아이템
        ),
        fetchImage(
          "패션잡화",
          recommendations.패션잡화?.색상,
          recommendations.패션잡화?.아이템
        ),
      ]);
    
      setImages(newImages);
    
      // 추천 데이터를 백엔드에 저장
      saveRecordToBackend(recommendations);
    };

    return (
      <div className="recommendation-page">
        <div className="background-pattern"></div>
        <header className="top-bar">
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </header>
        <main className="main-content">
        {loading ? (
          <GlobalLoading/>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : weatherData ? (
          <WeatherCard 
          weatherData={weatherData} 
          addressName={addressName} 
          customDate={customDate} 
          />
          ) : location?.latitude && location?.longitude ? (
            <Weather
              location={location}
              onWeatherData={setWeatherData}
              displayWeather={false}
            />
          ) : (
            <p>위치 정보를 가져오는 중...</p>
          )}
  
          {error ? (
            <div className="error-message">{error}</div>
          ) : recommendations && (
            <div className="recommendations-container">
              {["아우터", "상의", "하의", "패션잡화"].map((category) => (
                <div key={category} className="category-card">
                  <div className="category-content">
                    <h3 className="category-title">{category}</h3>
                    {images[category] ? (
                      <img
                        src={images[category]}
                        alt={`${category} 추천`}
                        className="category-image"
                      />
                    ) : (
                      <div className="image-placeholder">이미지 준비중</div>
                    )}
                    <div className="item-details">
                      <p className="item-name">
                        {recommendations[category]?.아이템}
                      </p>
                      <p className="item-color">
                        {recommendations[category]?.색상}
                      </p>
                    </div>
                    <button
                      className="more-info-button"
                      onClick={() => {
                        const colorValue = colors[recommendations[category]?.색상];
                        const genderValue = user?.gender ? gender[user.gender] : null;
                        if (colorValue && genderValue) {
                          window.open(
                            `https://www.musinsa.com/search/goods?keyword=${
                              recommendations[category]?.아이템
                            }&keywordType=keyword&gf=${genderValue}&color=${colorValue}`,
                            "_blank"
                          );
                        }
                      }}
                    >
                      더 알아보기
                      <ChevronRight className="icon" size={16} />
                    </button>
                  </div>
                </div>
              ))}
  
              <div className="recommendation-explanation">
                <h3>스타일 설명</h3>
                <p>{recommendations["추천 이유와 설명"]}</p>
              </div>
            </div>
          )}
        </main>
  
        <nav className="bottom-nav">
          <button 
            className={`nav-item ${currentLocation.pathname === '/' ? 'active' : ''}`}
            onClick={() => navigate('/')}
          >
            <Home size={24} />
            <span>홈</span>
          </button>
          <button 
            className={`nav-item ${currentLocation.pathname === '/inputpage' ? 'active' : ''}`}
            onClick={() => navigate('/inputpage')}
          >
            <Shirt size={24} />
            <span>코디</span>
          </button>
          <button 
            className={`nav-item ${currentLocation.pathname === '/mypage' ? 'active' : ''}`}
            onClick={() => navigate('/mypage')}
          >
            <User size={24} />
            <span>마이페이지</span>
          </button>
        </nav>
      </div>
    );
  }

export default RecommendationPage;
