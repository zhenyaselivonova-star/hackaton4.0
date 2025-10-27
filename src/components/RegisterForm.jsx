import { useState } from 'react';
import { authAPI, uploadAPI } from '../services/api';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert('Пароли не совпадают');
      return;
    }

    if (!formData.agreeTerms) {
      alert('Необходимо согласие с условиями использования');
      return;
    }

    setLoading(true);

    try {
      // 1. Регистрируем пользователя
      await authAPI.register(formData.username, formData.password);

      // 2. Автоматически логиним после регистрации
      const loginResponse = await authAPI.login(formData.username, formData.password);

      // Сохраняем токен
      localStorage.setItem('token', loginResponse.access_token);

      setIsRegistered(true);
      alert('Регистрация прошла успешно! Теперь вы можете загрузить файл.');

    } catch (error) {
      alert(error.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      alert('Пожалуйста, выберите файл');
      return;
    }

    setLoading(true);

    try {
      const result = await uploadAPI.uploadFile(selectedFile);
      setUploadResult(result);
      alert('Файл успешно загружен!');
    } catch (error) {
      alert(error.message || 'Ошибка загрузки файла');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileSelect = (e) => {
    if (e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  if (isRegistered) {
    return (
      <div className="auth-section">
        <div className="tab-content active">
          <h2>Регистрация успешна! 🎉</h2>
          <p>Добро пожаловать, <strong>{formData.username}</strong>!</p>

          <div className="upload-section" style={{ marginTop: '30px' }}>
            <h3>Загрузите ваш первый файл</h3>

            <div
              className="upload-area"
              onClick={() => document.getElementById('file-input').click()}
            >
              {selectedFile ? (
                <>
                  <div className="upload-icon">✅</div>
                  <p>Файл "{selectedFile.name}" готов к загрузке</p>
                </>
              ) : (
                <>
                  <div className="upload-icon">📁</div>
                  <p>Нажмите для выбора файла</p>
                </>
              )}
              <input
                type="file"
                id="file-input"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
            </div>

            <div className="profile-actions">
              <button
                className="btn"
                onClick={handleFileUpload}
                disabled={!selectedFile || loading}
              >
                {loading ? 'Загрузка...' : 'Загрузить файл'}
              </button>
            </div>

            {uploadResult && (
              <div style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: '#f0f8ff',
                borderRadius: '8px'
              }}>
                <h4>Результат загрузки:</h4>
                <pre>{JSON.stringify(uploadResult, null, 2)}</pre>
              </div>
            )}
          </div>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <button
              className="btn btn-secondary"
              onClick={() => {
                localStorage.removeItem('token');
                window.location.reload();
              }}
            >
              Выйти
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-section">
      <div className="tabs">
        <div className="tab active">Регистрация</div>
      </div>

      <div className="tab-content active">
        <h2>Начните свой путь сейчас</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-username">Имя пользователя</label>
            <input
              type="text"
              id="register-username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Введите имя пользователя"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-password">Пароль</label>
            <input
              type="password"
              id="register-password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Придумайте пароль"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="register-confirm-password">Подтвердите пароль</label>
            <input
              type="password"
              id="register-confirm-password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Повторите пароль"
              required
            />
          </div>
          <div className="checkbox-group">
            <input
              type="checkbox"
              id="agree-terms"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              required
            />
            <label htmlFor="agree-terms">Я согласен с условиями использования</label>
          </div>
          <button type="submit" className="btn" disabled={loading}>
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterForm;