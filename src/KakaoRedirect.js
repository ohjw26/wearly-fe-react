import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export function KakaoRedirect() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const code = new URL(window.location.href).searchParams.get("code");

  useEffect(() => {
    async function fetchData() {
      if (!code) {
        console.error("Authorization code가 없습니다.");
        setIsLoading(false);
        navigate("/");
        return;
      }

      try {
        const response = await fetch(`http://localhost:3000/oauth/kakao?code=${code}`, {  //code값을 백엔드로..
          method: "GET",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        });

        if (!response.ok) {
          console.error(`응답 오류: ${response.status} - ${response.statusText}`);
          setIsLoading(false);
          navigate("/");
          return;
        }

        const data = await response.json();
        console.log("Response Data:", data);

        if (data.user_id && data.jwt) {
          console.log("User ID:", data.user_id);
          console.log("JWT:", data.jwt);

          sessionStorage.setItem("jwt", data.jwt);

          window.dispatchEvent(new Event("jwt-update"));

          setIsLoading(false);
          navigate("/");
        } else {
          console.error("user_id나 jwt가 응답에 없습니다:", data);
          setIsLoading(false);
          navigate("/");
        }
      } catch (error) {
        console.error("Fetch 요청 오류:", error);
        setIsLoading(false);
        navigate("/");
      }
    }

    fetchData();
  }, [code, navigate]);

  if (isLoading) {
    return (
      <div>
        <h1>로그인 중입니다...</h1>
        <p>잠시만 기다려 주세요.</p>
      </div>
    );
  }

  return null;
}

export default KakaoRedirect;
