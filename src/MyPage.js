import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './MyPage.css';
import userIcon from './assets/userIcon.png';
import { useNavigate, useLocation } from 'react-router-dom';
import { Edit, History, LogOut, Home, Shirt, User } from 'lucide-react';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { FaTshirt, FaShoePrints, FaHatWizard } from 'react-icons/fa';
import 'antd/dist/reset.css';
import GlobalLoading from './GlobalLoading';
import { motion, AnimatePresence } from 'framer-motion';

function MyPage() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customStyle, setCustomStyle] = useState(false);
  const navigate = useNavigate();
  const currentLocation = useLocation();
  const loadingIcon = <LoadingOutlined style={{ fontSize: 48 }} spin />;

  const API_BASE_URL = 'http://localhost:8081';

  const handleHomeClick = () => {
    navigate('/');
  };

  useEffect(() => {
    axios.get(`${API_BASE_URL}/auth/status`, { withCredentials: true })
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
    return <GlobalLoading />;
  }

  if (!user) return <GlobalLoading />;

  return (
    <motion.div 
      className="my-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="background-pattern"></div>
      
      <div className="decorative-elements">
        <FaTshirt className="icon tshirt" />
        <FaShoePrints className="icon shoes" />
        <FaHatWizard className="icon hat" />
      </div>

      <motion.header 
        className="top-bar"
        initial={{ y: -70 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="wearly-logo" onClick={handleHomeClick}>
          <span className="logo-text">Wearly</span>
        </h1>
      </motion.header>

      <motion.main 
        className="main-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {!editMode ? (
            <motion.div 
              className="profile-card"
              key="profile"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div 
                className="profile-icon"
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.3 }}
              >
                <img src={userIcon} alt="User Icon" />
              </motion.div>
              <motion.h2 
                className="user-name"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                {user.name}
              </motion.h2>
              <motion.p 
                className="user-info"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                {user.age}세 {user.gender}
              </motion.p>
              <motion.p 
                className="user-info"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {user.height}cm {user.weight}kg
              </motion.p>
              <motion.p 
                className="user-info"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                선호 스타일: {user.style}
              </motion.p>
              <motion.div 
                className="button-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              >
                <motion.button 
                  className="btn btn-primary" 
                  onClick={() => setEditMode(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Edit size={18} />
                  회원 정보 수정
                </motion.button>
                <motion.button 
                  className="btn btn-primary" 
                  onClick={() => navigate('/recommendations')}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <History size={18} />
                  코디 추천 기록
                </motion.button>
                <motion.button 
                  className="btn btn-secondary" 
                  onClick={handleLogout}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <LogOut size={18} />
                  로그아웃
                </motion.button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.form 
              className="edit-form"
              key="edit"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <motion.input
                type="text"
                value={user.name}
                onChange={e => setUser({...user, name: e.target.value})}
                placeholder="이름"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              />
              <motion.input
                type="number"
                value={user.age}
                onChange={e => setUser({...user, age: e.target.value})}
                placeholder="나이"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.1 }}
              />
              <motion.div 
                className="radio-group"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.2 }}
              >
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
              </motion.div>
              <motion.input
                type="number"
                value={user.height}
                onChange={e => setUser({...user, height: e.target.value})}
                placeholder="키 (cm)"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.3 }}
              />
              <motion.input
                type="number"
                value={user.weight}
                onChange={e => setUser({...user, weight: e.target.value})}
                placeholder="몸무게 (kg)"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.4 }}
              />
              <motion.select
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
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.5 }}
              >
                <option value="">선호 스타일 선택</option>
                <option value="캐주얼">캐주얼</option>
                <option value="미니멀">미니멀</option>
                <option value="아메카지">아메카지</option>
                <option value="빈티지">빈티지</option>
                <option value="스트릿">스트릿</option>
                <option value="직접입력">직접 입력</option>
              </motion.select>
              {customStyle && (
                <motion.input
                  type="text"
                  value={user.style}
                  onChange={e => setUser({...user, style: e.target.value})}
                  placeholder="스타일 직접 입력"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: 0.6 }}
                />
              )}
              <motion.div 
                className="button-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.7 }}
              >
                <motion.button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setEditMode(false)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  취소
                </motion.button>
                <motion.button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleUpdateUser} 
                  disabled={loading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {loading ? "저장 중..." : "저장"}
                </motion.button>
              </motion.div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.main>

      <motion.nav 
        className="bottom-nav"
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <motion.button 
          className={`nav-item
 ${currentLocation.pathname === '/' ? 'active' : ''}`}
          onClick={() => navigate('/')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Home size={24} />
          <span>홈</span>
        </motion.button>
        <motion.button 
          className={`nav-item ${currentLocation.pathname === '/inputpage' ? 'active' : ''}`}
          onClick={() => navigate('/inputpage')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Shirt size={24} />
          <span>코디</span>
        </motion.button>
        <motion.button 
          className={`nav-item ${currentLocation.pathname === '/mypage' ? 'active' : ''}`}
          onClick={() => navigate('/mypage')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <User size={24} />
          <span>마이페이지</span>
        </motion.button>
      </motion.nav>
    </motion.div>
  );
}

export default MyPage;

