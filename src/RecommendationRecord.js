import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RecommendationRecord.css';
import colors from './colors.json';
import gender from './gender.json';
import { Calendar, MapPin, Sun, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLoading } from './LoadingContext';
import GlobalLoading from './GlobalLoading';

function RecommendationRecord() {
  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

  const handleMyPageClick = () => {
    navigate('/mypage');
  };

  // 사용자 데이터 가져오기
  useEffect(() => {
    axios.get(`${API_BASE_URL}/auth/status`, { withCredentials: true })
      .then(response => {
        setUser(response.data);
      })
      .catch(error => {
        console.error("사용자 데이터 가져오기 실패:", error);
      });
  }, []);

  // Record 데이터 가져오기
  useEffect(() => {
    if (user) {
      axios
        .get(`/records?platformId=${user.platformId}`, { withCredentials: true }) // platformId를 쿼리로 전달
        .then((response) => {
          setRecords(response.data); // 데이터 저장
          setLoading(false); // 로딩 종료
        })
        .catch((error) => {
          console.error('추천 기록 가져오기 실패:', error);
          setError('추천 기록을 가져오는 데 실패했습니다.');
          setLoading(false); // 로딩 종료
        });
    }
  }, [user]);

  // user의 gender 값으로 gender.json에서 값 가져옴
  const genderValue = user && user.gender ? gender[user.gender] : null;

  if (loading) {
    return (
      <GlobalLoading/>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="recommendation-record-container">
      <button className="back-button" onClick={handleMyPageClick}>
        <ArrowLeft className="back-icon" />
        뒤로가기
      </button>
      <header className="record-header">
        <h1>코디 추천 기록</h1>
      </header>
      
      {records.length === 0 ? (
        <div className="empty-state">
          <Calendar className="empty-icon" />
          <p>추천 기록이 없습니다.</p>
        </div>
      ) : (
        <div className="record-list">
          {records.map((record) => (
            <article key={record.record_id} className="record-card">
              <div className="record-info">
                <div className="info-row">
                  <Sun className="info-icon" />
                  <span className="info-label">날씨:</span>
                  <span className="info-value">{record.weather}</span>
                </div>
                <div className="info-row">
                  <MapPin className="info-icon" />
                  <span className="info-label">지역:</span>
                  <span className="info-value">{record.location}</span>
                </div>
              </div>
              
              <div className="clothing-items">
                <div className="item-row" 
                    onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.outerwear}&keywordType=keyword&gf=${genderValue}&color=${colors[record.outercolor]}`, '_blank')}>
                  <span className="item-label">아우터</span>
                  <span className="item-value">
                    <span className="color-dot" style={{backgroundColor: colors[record.outercolor]}}></span>
                    <span className="item-name">{record.outercolor} {record.outerwear}</span>
                  </span>
                </div>
              
                <div className="item-row"
                    onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.tops}&keywordType=keyword&gf=${genderValue}&color=${colors[record.topscolor]}`, '_blank')}>
                  <span className="item-label">상의</span>
                  <span className="item-value">
                    <span className="color-dot" style={{backgroundColor: colors[record.topscolor]}}></span>
                    <span className="item-name">{record.topscolor} {record.tops}</span>
                  </span>
                </div>
              
                <div className="item-row"
                    onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.bottoms}&keywordType=keyword&gf=${genderValue}&color=${colors[record.bottomscolor]}`, '_blank')}>
                  <span className="item-label">하의</span>
                  <span className="item-value">
                    <span className="color-dot" style={{backgroundColor: colors[record.bottomscolor]}}></span>
                    <span className="item-name">{record.bottomscolor} {record.bottoms}</span>
                  </span>
                </div>
              
                <div className="item-row"
                    onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.fashionAccessories}&keywordType=keyword&gf=${genderValue}&color=${colors[record.acccolor]}`, '_blank')}>
                  <span className="item-label">패션잡화</span>
                  <span className="item-value">
                    <span className="color-dot" style={{backgroundColor: colors[record.acccolor]}}></span>
                    <span className="item-name">{record.acccolor} {record.fashionAccessories}</span>
                  </span>
                </div>
            </div>
              
              <div className="record-footer">
                <Clock className="info-icon" />
                <time>{new Date(record.createdAt).toLocaleString()}</time>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecommendationRecord;
