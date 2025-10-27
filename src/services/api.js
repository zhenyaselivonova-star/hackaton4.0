// services/api.js
const API_BASE_URL = '/api';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async makeRequest(url, options = {}) {
        const fullUrl = `${this.baseURL}${url}`;
        console.log('🚀 Making request to:', fullUrl);

        try {
            const response = await fetch(fullUrl, options);
            console.log('📨 Response status:', response.status);

            if (response.status === 401) {
                this.handleUnauthorized();
                throw new Error('Authentication required. Please login again.');
            }

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Error response:', errorText);

                let errorMessage = `HTTP ${response.status}`;
                if (errorText) {
                    try {
                        const errorJson = JSON.parse(errorText);
                        errorMessage += `: ${errorJson.detail || errorText}`;
                    } catch {
                        errorMessage += `: ${errorText}`;
                    }
                }

                throw new Error(errorMessage);
            }

            const result = await response.json();
            console.log('✅ Success response:', result);
            return result;

        } catch (error) {
            console.error('💥 Request failed:', error);
            throw error;
        }
    }

    // Обработка неавторизованного доступа
    handleUnauthorized() {
        console.log('🔐 Unauthorized access - clearing tokens');
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('email');
        localStorage.removeItem('analysisCount');

        setTimeout(() => {
            window.location.reload();
        }, 1000);
    }

    // Проверка валидности токена
    isTokenValid() {
        const token = localStorage.getItem('authToken');
        return token && token.length > 10;
    }

    // Регистрация
    async register(userData) {
        const requestData = {
            username: userData.username,
            password: userData.password
        };

        const result = await this.makeRequest('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData),
        });

        if (result.access_token) {
            localStorage.setItem('authToken', result.access_token);
            localStorage.setItem('username', userData.username);
        }

        return result;
    }

    // Логин
    async login(email, password) {
        const formData = new URLSearchParams();
        formData.append('grant_type', 'password');
        formData.append('username', email);
        formData.append('password', password);
        formData.append('scope', '');
        formData.append('client_id', '');
        formData.append('client_secret', '');

        console.log('🔐 Login form data:', Object.fromEntries(formData));

        const result = await this.makeRequest('/auth/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData,
        });

        if (result.access_token) {
            localStorage.setItem('authToken', result.access_token);
            localStorage.setItem('email', email);
            localStorage.setItem('username', email.split('@')[0]);
            console.log('🔑 Token saved to localStorage');
        }

        return result;
    }

    // Получение профиля
    async getProfile() {
        if (!this.isTokenValid()) {
            throw new Error('No valid auth token found');
        }

        return {
            name: localStorage.getItem('username') || 'User',
            email: localStorage.getItem('email') || 'user@example.com',
            analysisCount: parseInt(localStorage.getItem('analysisCount') || '0')
        };
    }

    // Загрузка файлов
    async uploadFile(file) {
        if (!this.isTokenValid()) {
            throw new Error('Authentication required');
        }

        // Проверяем файл
        if (file.size > 10 * 1024 * 1024) {
            throw new Error('File too large. Max size: 10MB');
        }

        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            throw new Error('Unsupported file format. Use JPEG or PNG.');
        }

        const formData = new FormData();
        formData.append('files', file);

        const result = await this.makeRequest('/uploads/', {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            }
        });

        // Увеличиваем счетчик анализов
        const currentCount = parseInt(localStorage.getItem('analysisCount') || '0');
        localStorage.setItem('analysisCount', (currentCount + 1).toString());

        return Array.isArray(result) ? result[0] : result;
    }

    // Анализ изображения
    async analyzeImage(file) {
        return await this.uploadFile(file);
    }

    // Поиск по координатам
    async searchByCoordinates(latitude, longitude, radius_km = 10) {
        if (!this.isTokenValid()) {
            throw new Error('Authentication required');
        }

        const queryParams = new URLSearchParams({
            latitude: latitude.toString(),
            longitude: longitude.toString(),
            radius_km: radius_km.toString()
        });

        console.log('📍 Search coordinates:', { latitude, longitude, radius_km });

        const results = await this.makeRequest(`/search/by-coordinates?${queryParams}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            },
        });

        // Обрабатываем результаты с реальными фото из Yandex Cloud
        return await this.processSearchResults(results);
    }

    // РЕАЛЬНАЯ ЗАГРУЗКА ФОТО ИЗ YANDEX CLOUD
    async getImageDownloadUrl(storageKey) {
        if (!storageKey) {
            throw new Error('Storage key is required');
        }

        try {
            console.log('☁️ Getting download URL for storage key:', storageKey);

            // Прямой URL для Yandex Cloud Storage
            const directCloudUrl = this.getYandexCloudUrl(storageKey);
            console.log('🔗 Yandex Cloud URL:', directCloudUrl);

            // Возвращаем прямой URL - изображения будут загружаться напрямую из Yandex Cloud
            return directCloudUrl;

        } catch (error) {
            console.error('❌ Failed to get download URL:', error);
            return null;
        }
    }

    // Генерация URL для Yandex Cloud Storage
    getYandexCloudUrl(storageKey) {
        // Формат: https://storage.yandexcloud.net/<bucket-name>/<object-key>

        // Имя бакета в Yandex Cloud
        const bucketName = 'starlirabacket';

        // Если storage_key уже содержит полный путь, используем его как есть
        if (storageKey.includes('storage.yandexcloud.net')) {
            return storageKey;
        }

        // Если storage_key это просто имя файла, добавляем стандартный путь
        return `https://storage.yandexcloud.net/${bucketName}/${storageKey}`;
    }

    // ОБНОВЛЕННАЯ ОБРАБОТКА РЕЗУЛЬТАТОВ ПОИСКА
    async processSearchResults(results) {
        if (!Array.isArray(results)) {
            console.warn('⚠️ Search results are not an array:', results);
            return [];
        }

        console.log('📸 Processing search results:', results);

        // Обрабатываем все результаты параллельно
        const processedResults = await Promise.all(
            results.map(async (result) => {
                try {
                    let download_url = null;
                    let cloud_source = 'unknown';

                    // Получаем реальный URL из Yandex Cloud
                    if (result.storage_key) {
                        download_url = await this.getImageDownloadUrl(result.storage_key);
                        cloud_source = 'yandex_cloud';
                    }

                    // Если не удалось получить URL, используем временную заглушку
                    if (!download_url) {
                        download_url = this.getTemporaryImageUrl(result);
                        cloud_source = 'temporary';
                    }

                    return {
                        // Основные поля из бэкенда
                        id: result.id,
                        filename: result.filename || 'unknown.jpg',
                        storage_key: result.storage_key,
                        latitude: result.latitude,
                        longitude: result.longitude,
                        address: result.address,
                        confidence_score: result.confidence_score,
                        created_at: result.created_at,
                        status: result.status,
                        distance_km: result.distance_km || 0,

                        // РЕАЛЬНЫЙ URL из Yandex Cloud или временная заглушка
                        download_url: download_url,

                        // Информация об источнике
                        cloud_source: cloud_source,

                        // Дополнительная информация для отладки
                        _debug: {
                            has_storage_key: !!result.storage_key,
                            has_real_url: !!download_url && !download_url.includes('data:image/svg+xml'),
                            download_url_source: cloud_source,
                            cloud_provider: this.getCloudProviderName(cloud_source),
                            storage_key_sample: result.storage_key ? result.storage_key.substring(0, 30) + '...' : 'none'
                        }
                    };

                } catch (error) {
                    console.error('Error processing result:', error, result);
                    return {
                        ...result,
                        download_url: this.getTemporaryImageUrl(result),
                        cloud_source: 'error',
                        _debug: {
                            error: error.message,
                            has_storage_key: !!result.storage_key,
                            cloud_provider: 'error'
                        }
                    };
                }
            })
        );

        console.log('✅ All results processed:', processedResults);
        return processedResults;
    }

    // Получение читаемого имени облачного провайдера
    getCloudProviderName(cloudSource) {
        const providers = {
            'yandex_cloud': 'Yandex Cloud',
            'temporary': 'Temporary',
            'error': 'Error',
            'unknown': 'Unknown'
        };
        return providers[cloudSource] || 'Unknown';
    }

    // ВРЕМЕННАЯ ЗАГЛУШКА ТОЛЬКО ДЛЯ ОШИБОК (SVG для работы в России)
    getTemporaryImageUrl(result) {
        const text = result.filename || 'Image Not Available';
        const svg = `
            <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#4A90E2"/>
                <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                      fill="white" font-family="Arial, sans-serif" font-size="16">
                    ${text}
                </text>
            </svg>
        `;
        return `data:image/svg+xml;base64,${btoa(svg)}`;
    }

    // Прямая загрузка изображения по storage_key
    async downloadImage(storageKey) {
        if (!storageKey) {
            throw new Error('Storage key is required');
        }

        try {
            console.log('📥 Direct image download for:', storageKey);

            const response = await fetch(`${this.baseURL}/images/download/${storageKey}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                },
            });

            if (!response.ok) {
                throw new Error(`Download failed: ${response.status}`);
            }

            return await response.blob();

        } catch (error) {
            console.error('❌ Direct download failed:', error);
            throw error;
        }
    }

    // История поиска
    async getSearchHistory() {
        if (!this.isTokenValid()) {
            return [];
        }

        return await this.makeRequest('/search/history', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                'Content-Type': 'application/json',
            },
        });
    }

    // Проверка здоровья
    async healthCheck() {
        try {
            const response = await fetch(`${this.baseURL}/`);
            return response.ok;
        } catch (error) {
            return false;
        }
    }
}

const apiService = new ApiService();
export { apiService };