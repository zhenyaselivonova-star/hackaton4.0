import { useState, useRef, useEffect } from 'react';
import { apiService } from '../../services/api';

const ProfileInfo = ({ user, onLogout }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [searchResult, setSearchResult] = useState(null);
    const [searchHistory, setSearchHistory] = useState([]);
    const [backendStatus, setBackendStatus] = useState('checking');
    const fileInputRef = useRef(null);

    useEffect(() => {
        checkBackendStatus();
        loadSearchHistory();
    }, []);

    const checkBackendStatus = async () => {
        setBackendStatus('checking');
        try {
            const isHealthy = await apiService.healthCheck();
            setBackendStatus(isHealthy ? 'online' : 'offline');
        } catch (error) {
            setBackendStatus('offline');
        }
    };

    const loadSearchHistory = async () => {
        try {
            const history = await apiService.getSearchHistory();
            setSearchHistory(history);
        } catch (error) {
            console.log('Could not load history:', error);
        }
    };

    const handleFileSelect = (file) => {
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
            setSearchResult(null);
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreviewUrl(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSearch = async () => {
        if (!selectedFile) return;

        setIsAnalyzing(true);
        setSearchResult(null);

        try {
            console.log('=== STARTING ANALYSIS ===');
            console.log('File details:', {
                name: selectedFile.name,
                type: selectedFile.type,
                size: selectedFile.size,
                lastModified: selectedFile.lastModified
            });

            const result = await apiService.analyzeImage(selectedFile);
            setSearchResult(result);

            if (user.analysisCount !== undefined) {
                user.analysisCount += 1;
            }

            await loadSearchHistory();

        } catch (error) {
            console.error('Analysis error details:', error);

            let errorMessage = error.message;

            if (error.message.includes('500')) {
                errorMessage = 'Внутренняя ошибка сервера. Попробуйте позже или обратитесь к администратору.';
            } else if (error.message.includes('413')) {
                errorMessage = 'Файл слишком большой. Максимальный размер: 10MB.';
            } else if (error.message.includes('415')) {
                errorMessage = 'Неподдерживаемый формат файла. Используйте JPEG или PNG.';
            } else if (error.message.includes('401')) {
                errorMessage = 'Ошибка авторизации. Пожалуйста, войдите заново.';
                localStorage.removeItem('authToken');
                window.location.reload();
            }

            alert(`Ошибка анализа: ${errorMessage}`);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const formatCoordinates = (lat, lon) => {
        if (lat === undefined || lon === undefined) return 'Не определены';
        return `${lat?.toFixed(6)}, ${lon?.toFixed(6)}`;
    };

    const openInGoogleMaps = (lat, lon) => {
        if (lat && lon) {
            window.open(`https://www.google.com/maps?q=${lat},${lon}`, '_blank');
        }
    };

    const renderSearchResult = () => {
        if (!searchResult) return null;

        return (
            <div style={{
                marginTop: '20px',
                padding: '20px',
                backgroundColor: '#f8f9fa',
                borderRadius: '10px',
                border: '1px solid #e9ecef'
            }}>
                <h4 style={{ color: '#2575fc', marginBottom: '15px' }}>🔍 Результаты анализа:</h4>

                {/* Основная информация */}
                <div className="profile-details">
                    <div className="detail-item">
                        <label>ID:</label>
                        <span>{searchResult.id || 'Не указан'}</span>
                    </div>
                    <div className="detail-item">
                        <label>Файл:</label>
                        <span>{searchResult.filename || 'Не указан'}</span>
                    </div>
                    <div className="detail-item">
                        <label>Статус:</label>
                        <span>{searchResult.status || 'Не указан'}</span>
                    </div>
                </div>

                {/* Координаты */}
                <div className="profile-details" style={{ marginTop: '15px' }}>
                    <div className="detail-item">
                        <label>Широта:</label>
                        <span>{searchResult.image_metadata?.latitude || 'Не найдена'}</span>
                    </div>
                    <div className="detail-item">
                        <label>Долгота:</label>
                        <span>{searchResult.image_metadata?.longitude || 'Не найдена'}</span>
                    </div>
                    <div className="detail-item">
                        <label>Координаты:</label>
                        <span>{formatCoordinates(searchResult.image_metadata?.latitude, searchResult.image_metadata?.longitude)}</span>
                    </div>
                </div>

                {/* Адрес */}
                <div className="profile-details" style={{ marginTop: '15px' }}>
                    <div className="detail-item">
                        <label>Адрес:</label>
                        <span>{searchResult.address || 'Не определен'}</span>
                    </div>
                </div>

                {/* Кнопка карты */}
                {searchResult.image_metadata?.latitude && searchResult.image_metadata?.longitude && (
                    <div style={{ textAlign: 'center', marginTop: '15px' }}>
                        <button
                            className="btn btn-success"
                            onClick={() => openInGoogleMaps(
                                searchResult.image_metadata.latitude,
                                searchResult.image_metadata.longitude
                            )}
                            style={{ width: 'auto', padding: '10px 20px' }}
                        >
                            🗺️ Открыть в Google Maps
                        </button>
                    </div>
                )}

                {/* Ссылка для скачивания если есть */}
                {searchResult.download_url && (
                    <div style={{ textAlign: 'center', marginTop: '15px' }}>
                        <a
                            href={searchResult.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn"
                            style={{ width: 'auto', padding: '10px 20px', display: 'inline-block' }}
                        >
                            📥 Скачать обработанное изображение
                        </a>
                    </div>
                )}

                {/* Детали ответа для отладки */}
                <details style={{ marginTop: '15px' }}>
                    <summary>Детали ответа API</summary>
                    <pre style={{
                        backgroundColor: '#f1f1f1',
                        padding: '10px',
                        borderRadius: '5px',
                        overflow: 'auto',
                        maxHeight: '200px',
                        fontSize: '12px',
                        marginTop: '10px'
                    }}>
                        {JSON.stringify(searchResult, null, 2)}
                    </pre>
                </details>
            </div>
        );
    };

    return (
        <div className="profile-section active">
            <div className="profile-header">
                <div className="profile-avatar">
                    <span>{user.name.split(' ').map(n => n[0]).join('').toUpperCase()}</span>
                </div>
                <h1>{user.name}</h1>
                <p>{user.email}</p>

                <div style={{
                    marginTop: '10px',
                    padding: '8px 15px',
                    backgroundColor: backendStatus === 'online' ? 'rgba(46, 204, 113, 0.3)' : 'rgba(231, 76, 60, 0.3)',
                    borderRadius: '20px',
                    fontSize: '14px'
                }}>
                    {backendStatus === 'checking' ? '🔄 Проверка...' :
                     backendStatus === 'online' ? '✅ Бэкенд онлайн' : '❌ Бэкенд оффлайн'}
                </div>
            </div>

            <div className="profile-info">
                <h2>🔍 Сервис анализа фотографий</h2>
                <p>Загрузите фото для анализа метаданных и поиска информации</p>

                <div className="profile-details">
                    <div className="detail-item">
                        <label>Статус аккаунта:</label>
                        <span>Активный</span>
                    </div>
                    <div className="detail-item">
                        <label>Анализов выполнено:</label>
                        <span>{user.analysisCount || 0}</span>
                    </div>
                    <div className="detail-item">
                        <label>API endpoint:</label>
                        <span>POST /uploads/</span>
                    </div>
                </div>

                <div className="upload-section">
                    <h3>📤 Загрузите фото для анализа</h3>
                    <p>Система проанализирует метаданные изображения и найдет информацию</p>

                    <div
                        className={`upload-area ${previewUrl ? 'has-preview' : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                        style={{ cursor: backendStatus === 'online' ? 'pointer' : 'not-allowed', opacity: backendStatus === 'online' ? 1 : 0.6 }}
                    >
                        {previewUrl ? (
                            <>
                                <img src={previewUrl} alt="Preview" style={{ maxWidth: '300px', maxHeight: '200px', borderRadius: '8px' }} />
                                <p>Файл "{selectedFile?.name}" готов к анализу</p>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedFile(null);
                                        setPreviewUrl(null);
                                        setSearchResult(null);
                                    }}
                                    style={{ marginTop: '10px', width: 'auto' }}
                                >
                                    Выбрать другой файл
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="upload-icon">📷</div>
                                <p>Нажмите для выбора изображения</p>
                                <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
                                    Поддерживаются JPEG, PNG форматы (макс. 10MB)
                                </p>
                            </>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/jpeg,image/jpg,image/png"
                            style={{ display: 'none' }}
                            onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
                        />
                    </div>

                    {/* Результаты анализа */}
                    {renderSearchResult()}

                    {isAnalyzing && (
                        <div style={{ textAlign: 'center', margin: '20px 0' }}>
                            <div className="loading-spinner" style={{ display: 'block' }}></div>
                            <p style={{ marginTop: '10px', color: '#666' }}>Выполняем анализ изображения...</p>
                        </div>
                    )}

                    <div className="profile-actions">
                        <button
                            className="btn"
                            disabled={!selectedFile || isAnalyzing || backendStatus !== 'online'}
                            onClick={handleSearch}
                        >
                            {isAnalyzing ? '🔍 Анализ...' : '📊 Проанализировать фото'}
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={onLogout}
                        >
                            Выйти
                        </button>
                    </div>
                </div>

                {/* История поиска */}
                {searchHistory.length > 0 && (
                    <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '10px' }}>
                        <h4 style={{ color: '#2575fc', marginBottom: '15px' }}>📋 История поиска:</h4>
                        <div style={{ maxHeight: '200px', overflow: 'auto' }}>
                            {searchHistory.map((item, index) => (
                                <div key={index} style={{
                                    padding: '10px',
                                    marginBottom: '5px',
                                    backgroundColor: 'white',
                                    borderRadius: '5px',
                                    border: '1px solid #dee2e6'
                                }}>
                                    <strong>Тип:</strong> {item.query_type} |
                                    <strong> Результатов:</strong> {item.results_count} |
                                    <strong> Дата:</strong> {new Date(item.created_at).toLocaleDateString('ru-RU')}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfileInfo;