import { useState } from 'react';
import { apiService } from '../../services/api';

const Register = ({ onSuccess }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '', // Используем как username для логина
        password: '',
        confirmPassword: ''
    });
    const [agreeTerms, setAgreeTerms] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Валидация
        if (formData.password !== formData.confirmPassword) {
            setError('Пароли не совпадают');
            return;
        }

        if (!agreeTerms) {
            setError('Необходимо согласие с условиями использования');
            return;
        }

        if (formData.password.length < 6) {
            setError('Пароль должен содержать минимум 6 символов');
            return;
        }

        setLoading(true);

        try {
            // Согласно API, регистрация требует только username и password
            const userData = {
                username: formData.username,
                password: formData.password
            };

            console.log('Sending registration data:', userData);

            // Регистрируем пользователя
            const registerResponse = await apiService.register(userData);

            // После успешной регистрации автоматически логинимся
            // Используем username как email для логина (согласно API)
            const loginResponse = await apiService.login(formData.username, formData.password);

            // Создаем объект пользователя для передачи в onSuccess
            const userProfile = {
                name: formData.username,
                username: formData.username,
                email: formData.username, // Используем username как email
                analysisCount: 0
            };

            onSuccess(userProfile);

        } catch (error) {
            console.error('Registration error:', error);

            // Более понятные сообщения об ошибках
            if (error.message.includes('Username already registered')) {
                setError('Имя пользователя уже занято. Попробуйте другое.');
            } else if (error.message.includes('Email already registered')) {
                setError('Email уже зарегистрирован. Используйте другой email или войдите.');
            } else {
                setError(error.message || 'Ошибка регистрации. Проверьте введенные данные.');
            }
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

    const generateUsername = () => {
        const randomNum = Math.floor(Math.random() * 1000);
        const newUsername = `user${randomNum}`;
        setFormData(prev => ({
            ...prev,
            username: newUsername
        }));
    };

    return (
        <>
            <h2>Начните свой путь сейчас</h2>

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

                    {error.includes('Имя пользователя уже занято') && (
                        <div style={{ marginTop: '10px' }}>
                            <button
                                type="button"
                                onClick={generateUsername}
                                style={{
                                    background: 'none',
                                    border: '1px solid #c33',
                                    color: '#c33',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                }}
                            >
                                Сгенерировать новое имя
                            </button>
                        </div>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="register-username">
                        Имя пользователя
                        <small style={{ color: '#666', marginLeft: '5px' }}>
                            (будет использоваться для входа)
                        </small>
                    </label>
                    <input
                        type="text"
                        id="register-username"
                        name="username"
                        placeholder="Введите уникальное имя пользователя"
                        required
                        value={formData.username}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="register-password">Пароль</label>
                    <input
                        type="password"
                        id="register-password"
                        name="password"
                        placeholder="Придумайте пароль"
                        required
                        minLength="6"
                        value={formData.password}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="register-confirm-password">Подтвердите пароль</label>
                    <input
                        type="password"
                        id="register-confirm-password"
                        name="confirmPassword"
                        placeholder="Повторите пароль"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        disabled={loading}
                    />
                </div>

                <div className="checkbox-group">
                    <input
                        type="checkbox"
                        id="agree-terms"
                        required
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        disabled={loading}
                    />
                    <label htmlFor="agree-terms">Я согласен с условиями использования</label>
                </div>

                <button
                    type="submit"
                    className="btn"
                    disabled={loading}
                >
                    {loading ? 'Регистрация...' : 'Зарегистрироваться'}
                </button>
            </form>

            <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
                Уже есть аккаунт? <a href="#" onClick={() => window.location.reload()} style={{ color: '#2575fc' }}>Войдите</a>
            </div>
        </>
    );
};

export default Register;