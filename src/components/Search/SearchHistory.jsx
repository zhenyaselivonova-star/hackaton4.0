import { useState, useEffect } from 'react';
import { apiService } from '../../services/api';

const SearchHistory = () => {
  const [searchHistory, setSearchHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadSearchHistory = async () => {
    setLoading(true);
    try {
      const history = await apiService.getSearchHistory();
      setSearchHistory(history);
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
      alert('Не удалось загрузить историю поиска');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSearchHistory();
  }, []);

  return (
    <div className="search-history-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>📊 История поиска</h2>
        <button
          className="btn btn-secondary"
          onClick={loadSearchHistory}
          disabled={loading}
          style={{ width: 'auto', padding: '10px 20px' }}
        >
          {loading ? '🔄 Обновление...' : '🔄 Обновить'}
        </button>
      </div>

      {searchHistory.length > 0 ? (
        <div className="history-list">
          {searchHistory.map((historyItem, index) => (
            <div key={index} className="history-item" style={{
              border: '1px solid #eee',
              borderRadius: '8px',
              padding: '15px',
              marginBottom: '10px',
              backgroundColor: '#f9f9f9'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <p><strong>🔍 Тип запроса:</strong> {historyItem.query_type === 'coords' ? 'По координатам' : 'По адресу'}</p>
                  <p><strong>📅 Дата:</strong> {new Date(historyItem.created_at).toLocaleString('ru-RU')}</p>
                  <p><strong>✅ Результатов:</strong> {historyItem.results_count}</p>

                  {historyItem.params && (
                    <div style={{ marginTop: '10px', fontSize: '14px' }}>
                      <strong>⚙️ Параметры:</strong>
                      {historyItem.params.address && (
                        <p>🏠 Адрес: {historyItem.params.address}</p>
                      )}
                      {historyItem.params.latitude && historyItem.params.longitude && (
                        <p>📍 Координаты: {historyItem.params.latitude}, {historyItem.params.longitude}</p>
                      )}
                      {historyItem.params.radius_km && (
                        <p>📏 Радиус: {historyItem.params.radius_km} км</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          border: '2px dashed #ddd',
          borderRadius: '10px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>📝</div>
          <h4>История поиска пуста</h4>
          <p>Выполните поиск по адресу или координатам, чтобы увидеть историю здесь</p>
        </div>
      )}
    </div>
  );
};

export default SearchHistory;