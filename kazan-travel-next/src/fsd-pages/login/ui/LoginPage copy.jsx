"use client";

import React, { useState, useEffect } from 'react';
import { IMaskInput } from 'react-imask';
import { useNavigate } from '@/shared/lib/router';
import { requestCode, verifyCode } from '@/shared/api/authApi';
import { useAuthStore } from '@/shared/store/useAuthStore';
import './LoginPage.css';

const PHONE_MASK = '+{7} (000) 000-00-00';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setUser, loadUser } = useAuthStore();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [receivedCode, setReceivedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    const raw = phone.replace(/\D/g, '');
    if (raw.length < 10) {
      setError('Введите корректный номер телефона');
      return;
    }
    setLoading(true);
    try {
      const data = await requestCode(phone);
      setReceivedCode(data.code || '');
      setStep(2);
      setCode('');
    } catch (err) {
      setError(err.message || 'Не удалось отправить код');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    if (!code || code.replace(/\D/g, '').length < 4) {
      setError('Введите код из SMS');
      return;
    }
    setLoading(true);
    try {
      const data = await verifyCode(phone, code);
      setUser(data.user);
      navigate('/profile/personal', { replace: true });
    } catch (err) {
      setError(err.message || 'Неверный код');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToPhone = () => {
    setStep(1);
    setCode('');
    setReceivedCode('');
    setError('');
  };

  useEffect(() => {
    loadUser().then((loadedUser) => {
      if (loadedUser) {
        navigate('/profile/personal', { replace: true });
      }
    });
  }, [loadUser, navigate]);

  return (
    <div className="login-page container">
      <div className="login-page__inner">
        <h1 className="login-page__title">Вход</h1>

        {step === 1 && (
          <form className="login-page__form" onSubmit={handleRequestCode}>
            <div className="form-control">
              <label className="form-label">Номер телефона</label>
              <IMaskInput
                mask={PHONE_MASK}
                value={phone}
                onAccept={(value) => setPhone(value)}
                unmask={false}
                placeholder="+7 (999) 999-99-99"
                className="form-input"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              className="bg-[#F3F7FA] hover:bg-[#E8EDF2] text-[#212A33] flex flex-row justify-center items-center gap-[13px] h-[52px] px-[16px] py-[12px] rounded-[18px] font-bold text-[16px] leading-[120%] transition-colors duration-200"
              disabled={loading}
            >
              {loading ? 'Отправка…' : 'Получить код'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="login-page__form" onSubmit={handleVerifyCode}>
            <div className="form-control">
              <label className="form-label">Код из SMS</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Введите код"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="form-input"
                disabled={loading}
                autoFocus
              />
            </div>
            <p className="login-page__hint">
              Код отправлен на номер {phone}.
              {receivedCode && (
                <span className="login-page__code"> Код для входа: <strong>{receivedCode}</strong></span>
              )}
            </p>
            <button
              type="submit"
              className="login-page__submit button-main"
              disabled={loading || code.replace(/\D/g, '').length < 4}
            >
              {loading ? 'Вход…' : 'Войти'}
            </button>

          </form>
        )}

        {error && <div className="login-page__error">{error}</div>}
      </div>
    </div>
  );
};

export default LoginPage;
