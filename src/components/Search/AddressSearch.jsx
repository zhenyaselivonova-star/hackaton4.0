import { useState } from 'react';
import { apiService } from '../../services/api';

const AddressSearch = () => {
  const [searchParams, setSearchParams] = useState({
    address: '',
    radius_km: 1,
    time_interval_years: 3,
    min_score: 0.5,
    search_principle: 'radius'
  });
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchParams.address.trim()) {
      alert('Пожалуйста, введите адрес для поиска');
      return;
    }

    setLoading(true);
    try {
      const results = await apiService.searchImages(searchParams);
      setSearchResults(results);
    } catch (error) {
      alert(error.message || 'Ошибка поиска');
      console.error('Address search error:', error);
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

  return (
    <div className="address-search">
      <h2>🏠 Поиск по адресу</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Найдите фотографии по адресу или названию места
      </p>

      <form onSubmit={handleSearch}>
        <div className="form-group">
          <label htmlFor="search-address">Адрес или место</label>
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
              fontSize: '16px'
            }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="search-radius">Радиус поиска (км)</label>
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

        {/* Остальные поля формы как в оригинальном SearchSection.jsx */}

        <button
          type="submit"
          className="btn"
          disabled={loading || !searchParams.address.trim()}
          style={{ marginTop: '20px' }}
        >
          {loading ? '🔍 Поиск...' : '🎯 Найти фотографии'}
        </button>
      </form>

      {/* Результаты поиска */}
      {searchResults.length > 0 && (
        <div style={{ marginTop: '30px' }}>
          <h3>📸 Найдено фотографий: {searchResults.length}</h3>
          <div className="search-results">
            {searchResults.map((result, index) => (
              <div key={index} className="search-result-item" style={{
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '10px',
                display: 'flex',
                gap: '15px'
              }}>
                {result.download_url && (
                  <div style={{ flex: '0 0 150px' }}>
                    <img
                      src={result.download_url}
                      alt={result.filename}
                      style={{
                        width: '100%',
                        height: '100px',
                        objectFit: 'cover',
                        borderRadius: '5px'
                      }}
                    />
                  </div>
                )}
                <div style={{ flex: 1 }}>
                  <h4>{result.filename}</h4>
                  <p><strong>📍 Адрес:</strong> {result.address || 'Не указан'}</p>
                  {result.distance_km && (
                    <p><strong>📏 Расстояние:</strong> {result.distance_km} км</p>
                  )}
                  {result.download_url && (
                    <a
                      href={result.download_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#2575fc',
                        textDecoration: 'none',
                        fontWeight: 'bold'
                      }}
                    >
                      📥 Скачать изображение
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

export default AddressSearch;