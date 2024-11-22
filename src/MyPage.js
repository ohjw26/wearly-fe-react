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

  // 사용자 정보 업데이트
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

  // 세션 기반 로그아웃
  const handleLogout = () => {
    axios.post('/auth/logout', {}, { withCredentials: true })
      .then(() => {
        sessionStorage.clear(); 
        alert("로그아웃 되었습니다.");
        navigate("/login"); 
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
            <p>{user.age || '--'}세 {user.gender || '성별'}</p>
            <p>{user.height || 0}cm {user.weight || 0}kg</p>
            <p>선호 스타일: {user.style || ' '}</p>
            <div className="button-row">
              <button className="edit-button" onClick={() => setEditMode(true)}>
                회원 정보 수정
              </button>
              <button className="view-recommendations-button" onClick={() => navigate('/recommendations')}>
                코디 추천 기록
              </button>
            </div>
          </>
        ) : (
          <div className="edit-form">
            <input type="text" value={user.name || ''} placeholder="이름" onChange={e => setUser({...user, name: e.target.value})} />
            <input type="number" value={user.age || ''} placeholder="나이" onChange={e => setUser({...user, age: e.target.value})} />
            <input type="text" value={user.gender || ''} placeholder="성별" onChange={e => setUser({...user, gender: e.target.value})} />
            <input type="number" value={user.height || ''} placeholder="키(cm)" onChange={e => setUser({...user, height: e.target.value})} />
            <input type="number" value={user.weight || ''} placeholder="몸무게(kg)" onChange={e => setUser({...user, weight: e.target.value})} />
            <input type="text" value={user.style || ''} placeholder="선호 스타일" onChange={e => setUser({...user, style: e.target.value})} />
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
      <button className="back-button" onClick={() => navigate(-1)}>
        뒤로가기
      </button>
    </div>
  );
}

export default MyPage;
