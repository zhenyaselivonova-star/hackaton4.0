import { useState, useEffect } from 'react';
import AuthTabs from './components/Auth/AuthTabs';
import ProfileInfo from './components/Profile/ProfileInfo';
import SearchSection from './components/Search/SearchSection';
import UploadSection from './components/Upload/UploadSection';
import { apiService } from './services/api';
import './css/style.css';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState('upload'); // 'upload', 'search'

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const userData = await apiService.getProfile();
                setUser(userData);
            } catch (error) {
                console.error('Auth check failed:', error);
                localStorage.removeItem('authToken');
            }
        }
        setLoading(false);
    };

    const handleLoginSuccess = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('email');
        localStorage.removeItem('analysisCount');
        setUser(null);
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                color: 'white',
                fontSize: '18px'
            }}>
                Загрузка сервиса определения координат...
            </div>
        );
    }

    return (
        <div className="container">
            {/* Шапка с навигацией */}
            {user && (
                <div className="app-header" style={{
                    backgroundColor: 'white',
                    borderRadius: '15px',
                    padding: '20px',
                    marginBottom: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
                }}>
                    <div className="app-title">
                        <h1 style={{ margin: 0, color: '#2575fc', fontSize: '24px' }}>
                            🌍 Сервис анализа фотографий
                        </h1>
                    </div>

                    <div className="app-navigation" style={{ display: 'flex', gap: '15px' }}>
                        <button
                            className={`nav-btn ${activeSection === 'upload' ? 'active' : ''}`}
                            onClick={() => setActiveSection('upload')}
                            style={{
                                padding: '10px 20px',
                                border: '2px solid #2575fc',
                                background: activeSection === 'upload' ? '#2575fc' : 'white',
                                color: activeSection === 'upload' ? 'white' : '#2575fc',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                transition: 'all 0.3s'
                            }}
                        >

                            🔍 Поиск по координатам
                        </button>
                    </div>

                    <ProfileInfo user={user} onLogout={handleLogout} />
                </div>
            )}

            {/* Основной контент */}
            <div className="main-content">
                {!user ? (
                    // Не авторизован - показываем форму входа
                    <AuthTabs onSuccess={handleLoginSuccess} />
                ) : (
                    // Авторизован - показываем выбранную секцию
                    <>
                        {activeSection === 'upload' ? (
                            <UploadSection />
                        ) : (
                            <SearchSection />
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default App;