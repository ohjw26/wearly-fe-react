import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MyPage.css';
import userIcon from './assets/userIcon.png';
import { useNavigate } from 'react-router-dom';

function MyPage() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:8081/auth/status', { withCredentials: true })
      .then(response => {
        setUser(response.data);
      })
      .catch(error => {
        console.error("사용자 데이터 가져오기 실패:", error);
      });
  }, []);

  const handleUpdateUser = () => {
    setLoading(true);
    axios.post('/api/user/update', user, { withCredentials: true })
      .then(response => {
        if (response.status === 200) {
          alert("회원 정보가 성공적으로 업데이트되었습니다.");
          setEditMode(false);
        } else {
          alert("회원 정보 업데이트에 실패했습니다.");
        }
      })
      .catch(error => {
        console.error("회원 정보 업데이트 오류:", error.response ? error.response.data : error.message);
        alert("회원 정보 업데이트에 실패했습니다.");
      })
      .finally(() => setLoading(false));
  };

  const handleLogout = () => {
    const token = sessionStorage.getItem("jwt"); // JWT 토큰 가져오기
  
    axios.post(
      '/auth/logout',
      {},
      {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`, // JWT 토큰을 Authorization 헤더에 추가
        },
      }
    )
      .then(() => {
        sessionStorage.removeItem("jwt"); // JWT 제거
        alert("로그아웃 되었습니다....");
        navigate("/"); 
      })
      .catch(error => {
        console.error("로그아웃 실패:", error);
        alert("로그아웃에 실패했습니다.");
      });
  };
  

  if (!user) return <p>로딩 중...</p>;

  return (
    <div className="my-page-container">
      <div className="profile-card">
        <div className="profile-icon">
          <img src={userIcon} alt="프로필 이미지" className="userIcon" />
        </div>
        {!editMode ? (
          <>
            <h2>{user.name || '사용자 이름'}</h2>
            <p>{user.age || '나이 미정'}세 {user.gender || '성별 미정'}</p>
            <p>{user.height || 0}cm {user.weight || 0}kg</p>
            <button className="edit-button" onClick={() => setEditMode(true)}>
              회원 정보 수정
            </button>
          </>
        ) : (
          <div className="edit-form">
            <input type="text" value={user.name || ''} placeholder="이름" onChange={e => setUser({...user, name: e.target.value})} />
            <input type="number" value={user.age || ''} placeholder="나이" onChange={e => setUser({...user, age: e.target.value})} />
            <input type="text" value={user.gender || ''} placeholder="성별" onChange={e => setUser({...user, gender: e.target.value})} />
            <input type="number" value={user.height || ''} placeholder="키(cm)" onChange={e => setUser({...user, height: e.target.value})} />
            <input type="number" value={user.weight || ''} placeholder="몸무게(kg)" onChange={e => setUser({...user, weight: e.target.value})} />
            <button onClick={handleUpdateUser} disabled={loading}>
              {loading ? "저장 중..." : "저장"}
            </button>
            <button onClick={() => setEditMode(false)}>취소</button>
          </div>
        )}
      </div>
      <button className="logout-button" onClick={handleLogout}>
        로그아웃
      </button>
    </div>
  );
}

export default MyPage;
