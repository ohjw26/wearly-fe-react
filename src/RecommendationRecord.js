import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RecommendationRecord.css';
import colors from './colors.json';
import gender from './gender.json';
import { Calendar, MapPin, Sun, Clock, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlobalLoading from './GlobalLoading';
import { motion, AnimatePresence } from 'framer-motion';

function RecommendationRecord() {
  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showExitButton, setShowExitButton] = useState(false);
  const navigate = useNavigate();

  const API_BASE_URL = 'http://localhost:8081';

  const handleExitClick = () => {
    navigate('/mypage');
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

  useEffect(() => {
    if (user) {
      axios
        .get(`/records?platformId=${user.platformId}`, { withCredentials: true })
        .then((response) => {
          setRecords(response.data);
          setLoading(false);
        })
        .catch((error) => {
          console.error('추천 기록 가져오기 실패:', error);
          setError('추천 기록을 가져오는 데 실패했습니다.');
          setLoading(false);
        });
    }
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      const scrolledToBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;
      setShowExitButton(scrolledToBottom);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const genderValue = user && user.gender ? gender[user.gender] : null;

  if (loading) {
    return <GlobalLoading />;
  }

  if (error) {
    return (
      <motion.div 
        className="error-message"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
      >
        {error}
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="recommendation-record-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.header 
        className="record-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h1>코디 추천 기록</h1>
      </motion.header>
      
      <AnimatePresence mode="wait">
        {records.length === 0 ? (
          <motion.div 
            className="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <Calendar className="empty-icon" />
            <p>추천 기록이 없습니다.</p>
          </motion.div>
        ) : (
          <motion.div 
            className="record-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <AnimatePresence>
              {records.map((record, index) => (
                <motion.article 
                  key={record.record_id} 
                  className="record-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)' }}
                >
                  <motion.div 
                    className="record-info"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                  >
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
                  </motion.div>
                  
                  <motion.div 
                    className="clothing-items"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.3 }}
                  >
                    <motion.div 
                      className="item-row"
                      whileHover={{ x: 10, backgroundColor: 'rgba(241, 245, 249, 0.9)' }}
                      onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.outerwear}&keywordType=keyword&gf=${genderValue}&color=${colors[record.outercolor]}`, '_blank')}
                    >
                      <span className="item-label">아우터</span>
                      <span className="item-value">
                        <span className="color-dot" style={{backgroundColor: colors[record.outercolor]}}></span>
                        <span className="item-name">{record.outercolor} {record.outerwear}</span>
                      </span>
                    </motion.div>
                  
                    <motion.div 
                      className="item-row"
                      whileHover={{ x: 10, backgroundColor: 'rgba(241, 245, 249, 0.9)' }}
                      onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.tops}&keywordType=keyword&gf=${genderValue}&color=${colors[record.topscolor]}`, '_blank')}
                    >
                      <span className="item-label">상의</span>
                      <span className="item-value">
                        <span className="color-dot" style={{backgroundColor: colors[record.topscolor]}}></span>
                        <span className="item-name">{record.topscolor} {record.tops}</span>
                      </span>
                    </motion.div>
                  
                    <motion.div 
                      className="item-row"
                      whileHover={{ x: 10, backgroundColor: 'rgba(241, 245, 249, 0.9)' }}
                      onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.bottoms}&keywordType=keyword&gf=${genderValue}&color=${colors[record.bottomscolor]}`, '_blank')}
                    >
                      <span className="item-label">하의</span>
                      <span className="item-value">
                        <span className="color-dot" style={{backgroundColor: colors[record.bottomscolor]}}></span>
                        <span className="item-name">{record.bottomscolor} {record.bottoms}</span>
                      </span>
                    </motion.div>
                  
                    <motion.div 
                      className="item-row"
                      whileHover={{ x: 10, backgroundColor: 'rgba(241, 245, 249, 0.9)' }}
                      onClick={() => window.open(`https://www.musinsa.com/search/goods?keyword=${record.fashionAccessories}&keywordType=keyword&gf=${genderValue}&color=${colors[record.acccolor]}`, '_blank')}
                    >
                      <span className="item-label">패션잡화</span>
                      <span className="item-value">
                        <span className="color-dot" style={{backgroundColor: colors[record.acccolor]}}></span>
                        <span className="item-name">{record.acccolor} {record.fashionAccessories}</span>
                      </span>
                    </motion.div>
                  </motion.div>
                  
                  <motion.div 
                    className="record-footer"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.4 }}
                  >
                    <Clock className="info-icon" />
                    <time>{new Date(record.createdAt).toLocaleString()}</time>
                  </motion.div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {showExitButton && (
          <motion.button
            className="exit-button"
            onClick={handleExitClick}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X size={24} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default RecommendationRecord;

