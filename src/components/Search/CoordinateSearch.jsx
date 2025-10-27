import { useState } from 'react';
import { apiService } from '../../services/api';

const CoordinateSearch = () => {
  const [coordsParams, setCoordsParams] = useState({
    latitude: '',
    longitude: '',
    radius_km: 1
  });
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  const handleParamChange = (key, value) => {
    setCoordsParams(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleCoordinateSearch = async (e) => {
    e.preventDefault();

    if (!coordsParams.latitude || !coordsParams.longitude) {
      alert('Пожалуйста, введите координаты');
      return;
    }

    setLoading(true);
    try {
      const results = await apiService.searchByCoordinates(
        parseFloat(coordsParams.latitude),
        parseFloat(coordsParams.longitude),
        coordsParams.radius_km
      );
      setSearchResults(results);
    } catch (error) {
      alert(error.message || 'Ошибка поиска по координатам');
      console.error('Coordinate search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          setCoordsParams(prev => ({
            ...prev,
            latitude: lat.toFixed(6),
            longitude: lng.toFixed(6)
          }));

          setCurrentLocation({
            latitude: lat,
            longitude: lng
          });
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

  const clearSearch = () => {
    setCoordsParams({
      latitude: '',
      longitude: '',
      radius_km: 1
    });
    setSearchResults([]);
    setCurrentLocation(null);
  };

  return (
    <div className="coordinate-search" style={{
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '30px',
      marginBottom: '20px'
    }}>
      <h2>🔍 Поиск по координатам</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Найдите фотографии по точным географическим координатам
      </p>

      <form onSubmit={handleCoordinateSearch}>
        <div className="form-row" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '15px',
          marginBottom: '15px'
        }}>
          <div className="form-group">
            <label htmlFor="coord-latitude">Широта (latitude)</label>
            <input
              type="number"
              id="coord-latitude"
              step="any"
              value={coordsParams.latitude}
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
            <label htmlFor="coord-longitude">Долгота (longitude)</label>
            <input
              type="number"
              id="coord-longitude"
              step="any"
              value={coordsParams.longitude}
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
        </div>

        <div className="form-group">
          <label htmlFor="coord-radius">Радиус поиска (км)</label>
          <input
            type="range"
            id="coord-radius"
            min="0.1"
            max="50"
            step="0.1"
            value={coordsParams.radius_km}
            onChange={(e) => handleParamChange('radius_km', parseFloat(e.target.value))}
            style={{
              width: '100%',
              margin: '10px 0'
            }}
          />
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '14px',
            color: '#666'
          }}>
            <span>0.1 км</span>
            <span><strong>{coordsParams.radius_km} км</strong></span>
            <span>50 км</span>
          </div>
        </div>

        <div className="action-buttons" style={{
          display: 'flex',
          gap: '10px',
          marginTop: '20px'
        }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={getCurrentLocation}
            disabled={loading}
            style={{ flex: 1 }}
          >
            📍 Мое местоположение
          </button>

          <button
            type="submit"
            className="btn"
            disabled={loading || !coordsParams.latitude || !coordsParams.longitude}
            style={{ flex: 2 }}
          >
            {loading ? '🔍 Поиск...' : '🎯 Найти фото'}
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={clearSearch}
            style={{ flex: 1 }}
          >
            🗑️ Очистить
          </button>
        </div>
      </form>

      {/* Информация о текущем местоположении */}
      {currentLocation && (
        <div style={{
          marginTop: '15px',
          padding: '10px',
          backgroundColor: '#f0f7ff',
          border: '1px solid #2575fc',
          borderRadius: '8px',
          fontSize: '14px'
        }}>
          <strong>📍 Текущее местоположение:</strong><br />
          Широта: {currentLocation.latitude.toFixed(6)},
          Долгота: {currentLocation.longitude.toFixed(6)}
        </div>
      )}

      {/* Быстрые координаты */}
      <div style={{ marginTop: '20px' }}>
        <h4>🚀 Быстрый поиск по известным местам:</h4>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '10px',
          marginTop: '10px'
        }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCoordsParams({
              latitude: '55.7558',
              longitude: '37.6173',
              radius_km: 2
            })}
            style={{ fontSize: '12px', padding: '8px' }}
          >
            🏛️ Москва, Кремль
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCoordsParams({
              latitude: '59.9343',
              longitude: '30.3351',
              radius_km: 2
            })}
            style={{ fontSize: '12px', padding: '8px' }}
          >
            🏰 СПб, Эрмитаж
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setCoordsParams({
              latitude: '55.7339',
              longitude: '37.5889',
              radius_km: 1
            })}
            style={{ fontSize: '12px', padding: '8px' }}
          >
            🛍️ Москва, Арбат
          </button>
        </div>
      </div>

      {/* Результаты поиска */}
      {searchResults.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3>📸 Найдено фотографий: {searchResults.length}</h3>
          <div className="coordinate-results">
            {searchResults.map((result, index) => (
              <div key={index} className="coordinate-result-item" style={{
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
                    <p><strong>📍 Координаты:</strong> {result.latitude?.toFixed(6)}, {result.longitude?.toFixed(6)}</p>
                    {result.distance_km && (
                      <p><strong>📏 Расстояние:</strong> {result.distance_km} км</p>
                    )}
                    {result.confidence_score && (
                      <p><strong>⭐ Score:</strong> {result.confidence_score}</p>
                    )}
                    <p><strong>🕒 Дата:</strong> {new Date(result.created_at).toLocaleDateString('ru-RU')}</p>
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

      {searchResults.length === 0 && !loading && (
        <div style={{
          marginTop: '30px',
          textAlign: 'center',
          padding: '40px',
          color: '#666',
          border: '2px dashed #ddd',
          borderRadius: '10px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🌍</div>
          <h4>Введите координаты для поиска фотографий</h4>
          <p>Используйте точные географические координаты (широта и долгота)</p>
        </div>
      )}
    </div>
  );
};

export default CoordinateSearch;