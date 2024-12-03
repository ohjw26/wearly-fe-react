import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MyPage.css';
import userIcon from './assets/userIcon.png';
import { useNavigate, useLocation } from 'react-router-dom';
import { Edit, History, LogOut, ChevronLeft, Home, Shirt, User } from 'lucide-react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import 'antd/dist/reset.css';
import GlobalLoading from './GlobalLoading';

function MyPage() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customStyle, setCustomStyle] = useState(false);
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const loadingIcon = <LoadingOutlined style={{ fontSize: 48 }} spin />;
  // const handleMyPageClick = () => {
  //   navigate('/mypage');
  // };

  // const handleHomeClick = () => {
  //   navigate('/');
  // };
  const handleBackToMain = () => {
    navigate("/");
  };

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

  if (loading) {
    return (
      <GlobalLoading/>
    );
  }

  if (!user) return <GlobalLoading/>;

  return (
    <div className="my-page">
      <div className="background-pattern"></div>

      <main className="main-content">
        <div className="profile-card">
          <div className="profile-icon">
            <img src={userIcon} alt="User Icon" />
          </div>
          {!editMode ? (
            <>
              <h2 className="user-name">{user.name}</h2>
              <p className="user-info">{user.age}세 {user.gender}</p>
              <p className="user-info">{user.height}cm {user.weight}kg</p>
              <p className="user-info">선호 스타일: {user.style}</p>
              <div className="button-group">
                <button className="btn btn-primary" onClick={() => setEditMode(true)}>
                  <Edit size={18} />
                  회원 정보 수정
                </button>
                <button className="btn btn-primary" onClick={() => navigate('/recommendations')}>
                  <History size={18} />
                  코디 추천 기록
                </button>
              </div>
            </>
          ) : (
            <form className="edit-form">
              <input
                type="text"
                value={user.name}
                onChange={e => setUser({...user, name: e.target.value})}
                placeholder="이름"
              />
              <input
                type="number"
                value={user.age}
                onChange={e => setUser({...user, age: e.target.value})}
                placeholder="나이"
              />
              <div className="radio-group">
                <label>
                  <input
                    type="radio"
                    value="남성"
                    checked={user.gender === '남성'}
                    onChange={e => setUser({...user, gender: e.target.value})}
                  />
                  남성
                </label>
                <label>
                  <input
                    type="radio"
                    value="여성"
                    checked={user.gender === '여성'}
                    onChange={e => setUser({...user, gender: e.target.value})}
                  />
                  여성
                </label>
              </div>
              <input
                type="number"
                value={user.height}
                onChange={e => setUser({...user, height: e.target.value})}
                placeholder="키 (cm)"
              />
              <input
                type="number"
                value={user.weight}
                onChange={e => setUser({...user, weight: e.target.value})}
                placeholder="몸무게 (kg)"
              />
              <select
                value={user.style}
                onChange={e => {
                  if (e.target.value === '직접입력') {
                    setCustomStyle(true);
                    setUser({...user, style: ''});
                  } else {
                    setCustomStyle(false);
                    setUser({...user, style: e.target.value});
                  }
                }}
              >
                <option value="">선호 스타일 선택</option>
                <option value="캐주얼">캐주얼</option>
                <option value="미니멀">미니멀</option>
                <option value="아메카지">아메카지</option>
                <option value="빈티지">빈티지</option>
                <option value="스트릿">스트릿</option>
                <option value="직접입력">직접 입력</option>
              </select>
              {customStyle && (
                <input
                  type="text"
                  value={user.style}
                  onChange={e => setUser({...user, style: e.target.value})}
                  placeholder="스타일 직접 입력"
                />
              )}
              <div className="button-group">
                <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)}>
                  취소
                </button>
                <button type="button" className="btn btn-primary" onClick={handleUpdateUser} disabled={loading}>
                  {loading ? "저장 중..." : "저장"}
                </button>
              </div>
            </form>
          )}
          <div className="button-group">
            <button className="btn btn-secondary" onClick={handleLogout}>
              <LogOut size={18} />
              로그아웃
            </button>
            {/* <button className="btn btn-secondary" onClick={() => navigate(-1)}>
              <ChevronLeft size={18} />
              뒤로가기
            </button> */}
          </div>
        </div>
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

export default MyPage;
