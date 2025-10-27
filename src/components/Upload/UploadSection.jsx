import { useState, useRef } from 'react';
import { apiService } from '../../services/api';

const UploadSection = () => {
    const [uploading, setUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileSelect = (file) => {
        if (!file) return;

        // Проверка типа файла
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            alert('Пожалуйста, выберите файл в формате JPEG или PNG');
            return;
        }

        // Проверка размера файла
        if (file.size > 10 * 1024 * 1024) {
            alert('Файл слишком большой. Максимальный размер: 10MB');
            return;
        }

        // Загрузка файла
        handleFileUpload(file);
    };

    const handleFileUpload = async (file) => {
        setUploading(true);
        setUploadResult(null);

        try {
            const result = await apiService.uploadFile(file);
            setUploadResult({
                success: true,
                data: result,
                message: 'Файл успешно загружен и обработан!'
            });
        } catch (error) {
            setUploadResult({
                success: false,
                message: error.message || 'Ошибка при загрузке файла'
            });
        } finally {
            setUploading(false);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    };

    const onButtonClick = () => {
        fileInputRef.current?.click();
    };

    const getAnalysisCount = () => {
        return parseInt(localStorage.getItem('analysisCount') || '0');
    };

    return (
        <div className="upload-section" style={{
            backgroundColor: 'white',
            borderRadius: '15px',
            padding: '30px',
            marginBottom: '20px'
        }}>
            <h2>📤 Загрузка фото для анализа</h2>

            {/* Статус аккаунта */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                <div style={{
                    padding: '15px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#2575fc' }}>Статус аккаунта</h4>
                    <p style={{ margin: 0, fontWeight: 'bold', color: '#27ae60' }}>Активный</p>
                </div>

                <div style={{
                    padding: '15px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#2575fc' }}>Анализов выполнено</h4>
                    <p style={{ margin: 0, fontWeight: 'bold', color: '#2575fc' }}>{getAnalysisCount()}</p>
                </div>

                <div style={{
                    padding: '15px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '10px',
                    textAlign: 'center'
                }}>
                    <h4 style={{ margin: '0 0 5px 0', color: '#2575fc' }}>API endpoint</h4>
                    <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>POST /uploads/</p>
                </div>
            </div>

            <div style={{
                borderTop: '2px solid #f0f0f0',
                paddingTop: '20px'
            }}>
                <h3>Загрузите фото для анализа</h3>
                <p style={{ color: '#666', marginBottom: '20px' }}>
                    Система проанализирует метаданные изображения и найдет информацию
                </p>

                {/* Область загрузки */}
                <div
                    style={{
                        border: `2px dashed ${dragActive ? '#2575fc' : '#ddd'}`,
                        borderRadius: '15px',
                        padding: '40px 20px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        backgroundColor: dragActive ? '#f0f7ff' : '#fafafa',
                        transition: 'all 0.3s ease',
                        marginBottom: '20px'
                    }}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={onButtonClick}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        style={{ display: 'none' }}
                        onChange={handleChange}
                    />

                    <div style={{ fontSize: '48px', marginBottom: '15px' }}>
                        {uploading ? '⏳' : '📸'}
                    </div>

                    <h4 style={{ marginBottom: '10px', color: '#2575fc' }}>
                        {uploading ? 'Идет загрузка...' : 'Нажмите для выбора изображения'}
                    </h4>

                    <p style={{ color: '#666', margin: 0 }}>
                        Поддерживаются JPEG, PNG форматы (макс. 10MB)
                    </p>

                    {!uploading && (
                        <button
                            type="button"
                            className="btn"
                            style={{
                                marginTop: '15px',
                                width: 'auto',
                                padding: '10px 20px'
                            }}
                        >
                            Выбрать файл
                        </button>
                    )}
                </div>

                {/* Индикатор загрузки */}
                {uploading && (
                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        <div className="loading-spinner" style={{ display: 'inline-block' }}></div>
                        <p style={{ color: '#666', marginTop: '10px' }}>
                            Анализ метаданных изображения...
                        </p>
                    </div>
                )}

                {/* Результат загрузки */}
                {uploadResult && (
                    <div style={{
                        padding: '20px',
                        backgroundColor: uploadResult.success ? '#f0fff4' : '#fff5f5',
                        border: `1px solid ${uploadResult.success ? '#27ae60' : '#e74c3c'}`,
                        borderRadius: '10px',
                        marginTop: '20px'
                    }}>
                        <h4 style={{
                            color: uploadResult.success ? '#27ae60' : '#e74c3c',
                            marginBottom: '10px'
                        }}>
                            {uploadResult.success ? '✅ Успешно!' : '❌ Ошибка'}
                        </h4>
                        <p style={{ margin: '0 0 10px 0' }}>{uploadResult.message}</p>

                        {uploadResult.success && uploadResult.data && (
                            <div style={{
                                backgroundColor: 'white',
                                padding: '15px',
                                borderRadius: '8px',
                                marginTop: '10px'
                            }}>
                                <h5>📊 Результаты анализа:</h5>
                                <div style={{ fontSize: '14px' }}>
                                    <p><strong>Файл:</strong> {uploadResult.data.filename}</p>
                                    <p><strong>Статус:</strong> {uploadResult.data.status}</p>
                                    {uploadResult.data.address && (
                                        <p><strong>Адрес:</strong> {uploadResult.data.address}</p>
                                    )}
                                    {uploadResult.data.latitude && uploadResult.data.longitude && (
                                        <p>
                                            <strong>Координаты:</strong> {uploadResult.data.latitude}, {uploadResult.data.longitude}
                                        </p>
                                    )}
                                    {uploadResult.data.confidence_score && (
                                        <p><strong>Score:</strong> {uploadResult.data.confidence_score}</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UploadSection;