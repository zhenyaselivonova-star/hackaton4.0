import { useState } from 'react';
import Login from './Login';
import Register from './Register';

const AuthTabs = ({ onSuccess }) => {
    const [activeTab, setActiveTab] = useState('login');

    return (
        <div className="auth-section" id="auth-section">
            <div className="tabs">
                <div
                    className={`tab ${activeTab === 'login' ? 'active' : ''}`}
                    onClick={() => setActiveTab('login')}
                >
                    Вход
                </div>
                <div
                    className={`tab ${activeTab === 'register' ? 'active' : ''}`}
                    onClick={() => setActiveTab('register')}
                >
                    Регистрация
                </div>
            </div>

            <div className={`tab-content ${activeTab === 'login' ? 'active' : ''}`}>
                <Login onSuccess={onSuccess} />
            </div>

            <div className={`tab-content ${activeTab === 'register' ? 'active' : ''}`}>
                <Register onSuccess={onSuccess} />
            </div>
        </div>
    );
};

export default AuthTabs;