import { useState } from 'react';
import { apiService } from '../../services/api';

const SearchSection = () => {
  const [searchParams, setSearchParams] = useState({
    address: '',
    latitude: '',
    longitude: '',
    radius_km: 1,
    time_interval_years: 3,
    min_score: 0.5,
    search_principle: 'radius'
  });
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('coordinates'); // По умолчанию координаты
  const [currentLocation, setCurrentLocation] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let results;

      if (activeTab === 'coordinates') {
        // Валидация координат для поиска по координатам
        if (!searchParams.latitude || !searchParams.longitude) {
          alert('Пожалуйста, введите координаты для поиска');
          setLoading(false);
          return;
        }

        // Поиск по координатам
        results = await apiService.searchByCoordinates(
          parseFloat(searchParams.latitude),
          parseFloat(searchParams.longitude),
          searchParams.radius_km
        );
      } else if (activeTab === 'address') {
        // Валидация адреса
        if (!searchParams.address.trim()) {
          alert('Пожалуйста, введите адрес для поиска');
          setLoading(false);
          return;
        }

        // Поиск по адресу
        results = await apiService.searchImages(searchParams);
      }

      setSearchResults(results);

      // Обновляем историю поиска
      const history = await apiService.getSearchHistory();
      setSearchHistory(history);
    } catch (error) {
      alert(error.message || 'Ошибка поиска');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleParamChange = (key, value) => {
    setSearchParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const loadSearchHistory = async () => {
    try {
      const history = await apiService.getSearchHistory();
      setSearchHistory(history);
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
      alert('Не удалось загрузить историю поиска');
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          setSearchParams(prev => ({
            ...prev,
            latitude: lat.toFixed(6),
            longitude: lng.toFixed(6)
          }));

          setCurrentLocation({
            latitude: lat,
            longitude: lng
          });
          setActiveTab('coordinates');
          setLoading(false);
        },
        (error) => {
          alert('Не удалось получить текущее местоположение');
          console.error('Geolocation error:', error);
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      alert('Геолокация не поддерживается вашим браузером');
    }
  };

  const clearCoordinates = () => {
    setSearchParams(prev => ({
      ...prev,
      latitude: '',
      longitude: ''
    }));
    setCurrentLocation(null);
  };

  const setQuickLocation = (lat, lng, name) => {
    setSearchParams(prev => ({
      ...prev,
      latitude: lat.toString(),
      longitude: lng.toString()
    }));
    setActiveTab('coordinates');
  };

  return (
    <div className="search-section" style={{
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '30px',
      marginBottom: '20px'
    }}>
      <h2>🌍 Поиск изображений по местоположению</h2>

      {/* Навигация по вкладкам */}
      <div className="search-tabs" style={{
        marginBottom: '20px',
        display: 'flex',
        borderBottom: '2px solid #f0f0f0'
      }}>
        <button
          className={`tab-btn ${activeTab === 'address' ? 'active' : ''}`}
          onClick={() => setActiveTab('address')}
          style={{
            padding: '12px 24px',
            border: 'none',
            borderBottom: activeTab === 'address' ? '3px solid #2575fc' : '3px solid transparent',
            background: 'none',
            color: activeTab === 'address' ? '#2575fc' : '#666',
            fontWeight: activeTab === 'address' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '16px',
            transition: 'all 0.3s'
          }}
        >
          🏠 По адресу
        </button>

        <button
          className={`tab-btn ${activeTab === 'coordinates' ? 'active' : ''}`}
          onClick={() => setActiveTab('coordinates')}
          style={{
            padding: '12px 24px',
            border: 'none',
            borderBottom: activeTab === 'coordinates' ? '3px solid #2575fc' : '3px solid transparent',
            background: 'none',
            color: activeTab === 'coordinates' ? '#2575fc' : '#666',
            fontWeight: activeTab === 'coordinates' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '16px',
            transition: 'all 0.3s'
          }}
        >
          📍 По координатам
        </button>

        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
          style={{
            padding: '12px 24px',
            border: 'none',
            borderBottom: activeTab === 'history' ? '3px solid #2575fc' : '3px solid transparent',
            background: 'none',
            color: activeTab === 'history' ? '#2575fc' : '#666',
            fontWeight: activeTab === 'history' ? '600' : '400',
            cursor: 'pointer',
            fontSize: '16px',
            transition: 'all 0.3s'
          }}
        >
          📊 История
        </button>
      </div>

      {/* ФОРМА ПОИСКА ДЛЯ КООРДИНАТ */}
      {activeTab === 'coordinates' && (
        <form onSubmit={handleSearch}>
          {/* ПОЛЯ ДЛЯ ВВОДА КООРДИНАТ - ВИДИМЫЕ! */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr auto',
            gap: '15px',
            alignItems: 'end',
            marginBottom: '20px'
          }}>
            <div className="form-group">
              <label htmlFor="search-latitude">📐 Широта (latitude)</label>
              <input
                type="number"
                id="search-latitude"
                step="any"
                value={searchParams.latitude}
                onChange={(e) => handleParamChange('latitude', e.target.value)}
                placeholder="55.7558"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="search-longitude">📐 Долгота (longitude)</label>
              <input
                type="number"
                id="search-longitude"
                step="any"
                value={searchParams.longitude}
                onChange={(e) => handleParamChange('longitude', e.target.value)}
                placeholder="37.6173"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={clearCoordinates}
              disabled={!searchParams.latitude && !searchParams.longitude}
              style={{
                marginBottom: '15px',
                padding: '12px 15px',
                whiteSpace: 'nowrap',
                height: '44px'
              }}
            >
              🗑️ Очистить
            </button>
          </div>

          {/* Кнопка определения местоположения */}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={getCurrentLocation}
            disabled={loading}
            style={{
              marginBottom: '20px',
              width: '100%',
              padding: '12px 15px'
            }}
          >
            {loading ? '🔄 Получение...' : '📍 Использовать мое местоположение'}
          </button>

          {/* Быстрый выбор локаций */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', color: '#666', fontWeight: '500' }}>
              🚀 Быстрый выбор:
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '10px'
            }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuickLocation('55.7558', '37.6173', 'Москва, Кремль')}
                style={{ fontSize: '12px', padding: '8px' }}
              >
                🏛️ Москва, Кремль
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuickLocation('59.9343', '30.3351', 'СПб, Эрмитаж')}
                style={{ fontSize: '12px', padding: '8px' }}
              >
                🏰 СПб, Эрмитаж
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setQuickLocation('55.7339', '37.5889', 'Москва, Арбат')}
                style={{ fontSize: '12px', padding: '8px' }}
              >
                🛍️ Москва, Арбат
              </button>
            </div>
          </div>

          {/* Общие параметры поиска */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginTop: '20px'
          }}>
            <div className="form-group">
              <label htmlFor="search-radius">📏 Радиус поиска (км)</label>
              <input
                type="number"
                id="search-radius"
                value={searchParams.radius_km}
                onChange={(e) => handleParamChange('radius_km', parseInt(e.target.value))}
                min="1"
                max="100"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="search-interval">⏰ Временной интервал (лет)</label>
              <input
                type="number"
                id="search-interval"
                value={searchParams.time_interval_years}
                onChange={(e) => handleParamChange('time_interval_years', parseInt(e.target.value))}
                min="1"
                max="10"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginTop: '15px'
          }}>
            <div className="form-group">
              <label htmlFor="search-min-score">⭐ Минимальный score</label>
              <input
                type="number"
                id="search-min-score"
                value={searchParams.min_score}
                onChange={(e) => handleParamChange('min_score', parseFloat(e.target.value))}
                min="0.1"
                max="1.0"
                step="0.1"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="search-principle">🎯 Принцип поиска</label>
              <select
                id="search-principle"
                value={searchParams.search_principle}
                onChange={(e) => handleParamChange('search_principle', e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              >
                <option value="radius">В радиусе</option>
                <option value="nearest">Ближайшие</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{
              marginTop: '20px',
              padding: '15px 30px',
              fontSize: '16px',
              fontWeight: '600',
              width: '100%'
            }}
          >
            {loading ? '🔍 Идет поиск...' : '🎯 Найти изображения по координатам'}
          </button>
        </form>
      )}

      {/* ФОРМА ПОИСКА ДЛЯ АДРЕСА */}
      {activeTab === 'address' && (
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label htmlFor="search-address">🏠 Адрес или название места</label>
            <input
              type="text"
              id="search-address"
              value={searchParams.address}
              onChange={(e) => handleParamChange('address', e.target.value)}
              placeholder="Например: Москва, Красная площадь или Париж, Эйфелева башня"
              style={{
                width: '100%',
                padding: '12px 15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px',
                marginBottom: '15px'
              }}
            />
          </div>

          {/* Общие параметры поиска */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginTop: '20px'
          }}>
            <div className="form-group">
              <label htmlFor="search-radius">📏 Радиус поиска (км)</label>
              <input
                type="number"
                id="search-radius"
                value={searchParams.radius_km}
                onChange={(e) => handleParamChange('radius_km', parseInt(e.target.value))}
                min="1"
                max="100"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="search-interval">⏰ Временной интервал (лет)</label>
              <input
                type="number"
                id="search-interval"
                value={searchParams.time_interval_years}
                onChange={(e) => handleParamChange('time_interval_years', parseInt(e.target.value))}
                min="1"
                max="10"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '15px',
            marginTop: '15px'
          }}>
            <div className="form-group">
              <label htmlFor="search-min-score">⭐ Минимальный score</label>
              <input
                type="number"
                id="search-min-score"
                value={searchParams.min_score}
                onChange={(e) => handleParamChange('min_score', parseFloat(e.target.value))}
                min="0.1"
                max="1.0"
                step="0.1"
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="search-principle">🎯 Принцип поиска</label>
              <select
                id="search-principle"
                value={searchParams.search_principle}
                onChange={(e) => handleParamChange('search_principle', e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '16px'
                }}
              >
                <option value="radius">В радиусе</option>
                <option value="nearest">Ближайшие</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{
              marginTop: '20px',
              padding: '15px 30px',
              fontSize: '16px',
              fontWeight: '600',
              width: '100%'
            }}
          >
            {loading ? '🔍 Идет поиск...' : '🎯 Найти изображения по адресу'}
          </button>
        </form>
      )}

      {/* ИСТОРИЯ ПОИСКА */}
      {activeTab === 'history' && (
        <div className="tab-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>📊 История поиска</h3>
            <button
              className="btn btn-secondary"
              onClick={loadSearchHistory}
              style={{ width: 'auto', padding: '10px 20px' }}
            >
              🔄 Обновить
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
              <p>Выполните поиск по координатам, чтобы увидеть историю здесь</p>
            </div>
          )}
        </div>
      )}

      {/* Результаты поиска */}
      {searchResults.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3>📸 Найдено изображений: {searchResults.length}</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <span>Результаты поиска {activeTab === 'coordinates' ? 'по координатам' : 'по адресу'}</span>
            <button
              className="btn btn-secondary"
              onClick={() => setSearchResults([])}
              style={{ width: 'auto', padding: '8px 16px', fontSize: '14px' }}
            >
              🗑️ Очистить
            </button>
          </div>

          <div className="search-results">
            {searchResults.map((result, index) => (
              <div key={index} className="search-result-item" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '10px',
                display: 'flex',
                gap: '15px',
                alignItems: 'flex-start'
              }}>
                {result.download_url && (
                  <div style={{ flex: '0 0 120px' }}>
                    <img
                      src={result.download_url}
                      alt={result.filename}
                      style={{
                        width: '100%',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '5px'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>
                    {result.filename}
                  </h4>
                  <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
                    <p><strong>📍 Адрес:</strong> {result.address || 'Не указан'}</p>
                    {result.distance_km && (
                      <p><strong>📏 Расстояние:</strong> {result.distance_km} км</p>
                    )}
                    {result.confidence_score && (
                      <p><strong>⭐ Score:</strong> {result.confidence_score}</p>
                    )}
                    {result.latitude && result.longitude && (
                      <p><strong>🌐 Координаты:</strong> {parseFloat(result.latitude).toFixed(6)}, {parseFloat(result.longitude).toFixed(6)}</p>
                    )}
                    <p><strong>🕒 Дата создания:</strong> {new Date(result.created_at).toLocaleDateString('ru-RU')}</p>
                  </div>
                  {result.download_url && (
                    <a
                      href={result.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#2575fc',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        display: 'inline-block',
                        marginTop: '8px'
                      }}
                    >
                      📥 Скачать оригинал
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchSection;