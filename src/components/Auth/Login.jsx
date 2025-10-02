import { useState } from 'react';
import { apiService } from '../../services/api';

const Login = ({ onSuccess }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Логинимся и получаем токен
            const response = await apiService.login(formData.email, formData.password);

            // Сохраняем email для использования в профиле
            localStorage.setItem('email', formData.email);
            localStorage.setItem('username', formData.email.split('@')[0]);

            // Получаем профиль пользователя после успешного логина
            const userProfile = await apiService.getProfile();

            // Передаем данные пользователя в родительский компонент
            onSuccess(userProfile);

        } catch (error) {
            console.error('Login error:', error);
            setError(error.message || 'Ошибка входа. Проверьте email и пароль.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (error) setError('');
    };

    return (
        <>
            <h2>Войдите в кабинет</h2>

            {error && (
                <div style={{
                    padding: '10px',
                    backgroundColor: '#fee',
                    border: '1px solid #fcc',
                    borderRadius: '5px',
                    color: '#c33',
                    marginBottom: '15px',
                    fontSize: '14px'
                }}>
                    ❌ {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="login-email">Email</label>
                    <input
                        type="email"
                        id="login-email"
                        name="email"
                        placeholder="Введите ваш email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="login-password">Пароль</label>
                    <input
                        type="password"
                        id="login-password"
                        name="password"
                        placeholder="Введите ваш пароль"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>
                <div className="checkbox-group">
                    <input type="checkbox" id="remember-me" />
                    <label htmlFor="remember-me">Запомнить меня</label>
                </div>
                <button type="submit" className="btn" disabled={loading}>
                    {loading ? 'Вход...' : 'Войти'}
                </button>
            </form>

            <div className="separator">
                <span>Или войдите с помощью</span>
            </div>

            <div className="social-login">
                <div className="social-btn">VK</div>
                <div className="social-btn">FB</div>
                <div className="social-btn">G</div>
            </div>
        </>
    );
};

export default Login;