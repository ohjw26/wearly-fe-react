// import { useNavigate } from "react-router-dom";
// import { useEffect, useState } from "react";

// export function KakaoRedirect() {
//   const navigate = useNavigate();
//   const [isLoading, setIsLoading] = useState(true);
//   const code = new URL(window.location.href).searchParams.get("code");

//   useEffect(() => {
//     async function fetchData() {
//       if (!code) {
//         console.error("Authorization code가 없습니다.");
//         setIsLoading(false);
//         navigate("/");
//         return;
//       }

//       try {
//         const response = await fetch(`http://localhost:8081/auth/kakao/callback?code=${code}`, {  // 백엔드 URL로 코드 전송
//           method: "GET",
//           credentials: "include", 
//           headers: {
//             "Content-Type": "application/x-www-form-urlencoded",
//           },
//         });

//         if (!response.ok) {
//           console.error(`응답 오류: ${response.status} - ${response.statusText}`);
//           setIsLoading(false);
//           navigate("/"); // 실패 시 로그인 페이지로 리디렉션
//           return;
//         }

//         const data = await response.json();
//         console.log("Response Data:", data);

//         if (data && data.status === "success") { // 인증 성공 여부 확인
//           console.log("로그인 성공");
//           setIsLoading(false);
//           window.location.href = "/";
//         } else {
//           console.error("인증에 실패했습니다:", data);
//           setIsLoading(false);
//           navigate("/"); // 실패 시 로그인 페이지로 리디렉션
//         }
//       } catch (error) {
//         console.error("Fetch 요청 오류:", error);
//         setIsLoading(false);
//         navigate("/"); // 오류 발생 시 로그인 페이지로 리디렉션
//       }
//     }

//     fetchData();
//   }, [code, navigate]);

//   if (isLoading) {
//     return (
//       <div>
//         <h1>로그인 중입니다...</h1>
//         <p>잠시만 기다려 주세요.</p>
//       </div>
//     );
//   }

//   return null;
// }

// export default KakaoRedirect;
