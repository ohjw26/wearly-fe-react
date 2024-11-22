import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RecommendationRecord.css';

function RecommendationRecord() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Record 데이터 가져오기
  useEffect(() => {
    axios
      .get('/records', { withCredentials: true }) // Record 데이터를 GET 요청으로 가져옴
      .then((response) => {
        setRecords(response.data); // 데이터 저장
        setLoading(false); // 로딩 종료
      })
      .catch((error) => {
        console.error('추천 기록 가져오기 실패:', error);
        setError('추천 기록을 가져오는 데 실패했습니다.');
        setLoading(false); // 로딩 종료
      });
  }, []);

  if (loading) {
    return <p>로딩 중...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="recommendation-record-container">
      <h2>코디 추천 기록</h2>
      {records.length === 0 ? (
        <p>추천 기록이 없습니다.</p>
      ) : (
        <ul className="record-list">
          {records.map((record) => (
            <li key={record.record_id} className="record-item">
              
              <p>날씨: {record.weather}</p>
              <p>지역: {record.location}</p>
              <p 
                style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
                onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.outerwear}`, '_blank')}
              >
                아우터: {record.outerwear}
              </p>
              <p 
                style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
                onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.tops}`, '_blank')}
              >
                상의: {record.tops}
              </p>
              <p 
                style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
                onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.bottoms}`, '_blank')}
              >
                하의: {record.bottoms}
              </p>
              <p 
                style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
                onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.fashionAccessories}`, '_blank')}
              >
                패션잡화: {record.fashionAccessories}
              </p>
              <p>아이템: {record.items}</p>
              <p>추천 날짜: {new Date(record.createdAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default RecommendationRecord;
