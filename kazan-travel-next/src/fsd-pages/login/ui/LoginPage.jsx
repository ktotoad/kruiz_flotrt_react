"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { IMaskInput } from 'react-imask';
import { useNavigate, useSearchParams } from '@/shared/lib/router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { requestCode, verifyCode, getMe } from '@/shared/api/authApi';
import { useAuthStore } from '@/shared/store/useAuthStore';
import { createTourOrder } from '@/shared/api/orderApi';
import { BOOKING_TOUR_ID_KEY, BOOKING_ORDER_ID_KEY, BOOKING_CURRENCY_KEY } from '@/pages/tours-detail/ui/Buy/Buy';
import Loader from '@/widgets/loader';
import './LoginPage.css';

const PHONE_MASK = '+{7} (000) 000-00-00';
const PHONE_MIN_LENGTH = 11;
const CODE_MAX_LENGTH = 6;
const CODE_MIN_LENGTH = 4;
const RESEND_COOLDOWN = 60;

const PRIMARY_BUTTON_CLASS = [
  'w-max flex items-center h-10 px-4 py-3 rounded-[16px]',
  'bg-[#222D75] text-white text-[14px] font-medium',
  'hover:opacity-90 transition-opacity duration-200',
  'disabled:opacity-50 disabled:cursor-not-allowed'
].join(' ');

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuthStore();

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [receivedCode, setReceivedCode] = useState('');
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const codeInputRef = useRef(null);

  const getRedirectPathAfterLogin = useCallback(async () => {
    const tourId = localStorage.getItem(BOOKING_TOUR_ID_KEY);

    if (tourId && Number.isFinite(Number(tourId))) {
      try {
        const currency = localStorage.getItem(BOOKING_CURRENCY_KEY) || 'RUB';
        const order = await createTourOrder(Number(tourId), currency);
        localStorage.removeItem(BOOKING_TOUR_ID_KEY);
        localStorage.removeItem(BOOKING_CURRENCY_KEY);

        if (order?.id != null) {
          localStorage.setItem(BOOKING_ORDER_ID_KEY, String(order.id));
          return `/profile/checkout/${order.id}`;
        }
      } catch (e) {
        console.warn('Не удалось создать заказ при логине:', e);
      }
    }

    const from = searchParams.get('from');
    return from ? decodeURIComponent(from) : '/profile/personal';
  }, [searchParams]);

  const { isLoading: isCheckingAuth } = useQuery({
    queryKey: ['currentUser'],
    queryFn: getMe,
    onSuccess: async (data) => {
      if (data?.user) {
        setUser(data.user);
        const path = await getRedirectPathAfterLogin();
        navigate(path, { replace: true });
      }
    },
    onError: (err) => {
      if (err?.status !== 401) {
        setError('Ошибка проверки авторизации');
      }
    },
    retry: false,
    retryOnMount: false,
    staleTime: 5 * 60 * 1000,
  });

  const requestCodeMutation = useMutation({
    mutationFn: () => requestCode(phone),
    onSuccess: (data) => {
      setError('');
      setReceivedCode(data.code || '');
      setStep(2);
      setCode('');
      setResendCooldown(RESEND_COOLDOWN);
    },
    onError: (err) => {
      const message = err?.response?.data?.message || err?.message || 'Не удалось отправить код';
      setError(message);
    },
  });

  const verifyCodeMutation = useMutation({
    mutationFn: () => verifyCode(phone, code),
    onSuccess: async (data) => {
      setError('');
      setUser(data.user);
      const path = await getRedirectPathAfterLogin();
      navigate(path, { replace: true });
    },
    onError: (err) => {
      const message = err?.response?.data?.message || err?.message || 'Неверный код';
      setError(message);
    },
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (step === 2 && codeInputRef.current) {
      codeInputRef.current.focus();
    }
  }, [step]);

  const handlePhoneChange = (value) => {
    setPhone(value);
    if (error) setError('');
  };

  const handleCodeChange = (value) => {
    const raw = value.replace(/\D/g, '').slice(0, CODE_MAX_LENGTH);
    setCode(raw);
    if (error) setError('');
  };

  const handleRequestCode = (e) => {
    e.preventDefault();

    const rawPhone = phone.replace(/\D/g, '');
    if (rawPhone.length < PHONE_MIN_LENGTH) {
      setError('Введите корректный номер телефона');
      return;
    }

    setError('');
    requestCodeMutation.mutate();
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();

    const rawCode = code.replace(/\D/g, '');
    if (rawCode.length < CODE_MIN_LENGTH) {
      setError('Введите код из SMS');
      return;
    }

    setError('');
    verifyCodeMutation.mutate();
  };

  const handleResendCode = () => {
    if (resendCooldown > 0 || requestCodeMutation.isPending) return;
    setError('');
    requestCodeMutation.mutate();
  };

  if (isCheckingAuth) {
    return <Loader variant="screen" />;
  }

  return (
    <div className="login-page container">
      <div className="login-page__inner">
        <h1 className="login-page__title">
          Вход
        </h1>

        {step === 1 && (
          <form className="login-page__form space-y-6" onSubmit={handleRequestCode} noValidate>
            <div className="form-control">
              <label className="form-label">Номер телефона</label>
              <IMaskInput
                mask={PHONE_MASK}
                value={phone}
                onAccept={handlePhoneChange}
                placeholder="+7 (999) 999-99-99"
                className="form-input"
                disabled={requestCodeMutation.isPending}
                autoFocus
              />
            </div>

            <button
              type="submit"
              className={PRIMARY_BUTTON_CLASS}
              disabled={requestCodeMutation.isPending}
            >
              {requestCodeMutation.isPending ? 'Отправка…' : 'Получить код'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form className="login-page__form space-y-6" onSubmit={handleVerifyCode} noValidate>
            
            
            <div className="p-4 bg-[#F3F7FA] rounded-[16px] border border-[#E8EDF2]">
              <p className="text-[13px] text-[#6B7280] leading-[1.4]">
                <strong className="text-[#212A33]  text-[#222D75] font-medium">Быстрая регистрация</strong> — без паролей и лишних полей. 
                Номер телефона будет использоваться для входа и важных уведомлений.
              </p>
            </div>

            <div className="form-control">
              <label className="form-label">Код из SMS</label>
              <input
                ref={codeInputRef}
                type="text"
                inputMode="numeric"
                maxLength={CODE_MAX_LENGTH}
                placeholder="Введите код"
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="form-input"
                disabled={verifyCodeMutation.isPending}
                autoFocus
              />
            </div>

            <p className="login-page__hint text-sm text-gray-600">
              <span className="flex items-center gap-2 mb-2">
                Код отправлен на номер{' '}
                <span className="inline-flex items-center text-sm font-semibold">
                  {phone}
                </span>
              </span>
              {receivedCode && (
                <div className="mt-3 p-4 bg-[#F3F7FA] rounded-[16px]">
                  <div className="text-xs text-gray-500 mb-2">Код для входа</div>
                  <div className="font-mono text-2xl text-[#222D75] tracking-[0.3em] font-bold">
                    {receivedCode}
                  </div>
                </div>
              )}
            </p>

            <button
              type="submit"
              className={`${PRIMARY_BUTTON_CLASS} mt-2`}
              disabled={verifyCodeMutation.isPending || code.replace(/\D/g, '').length < CODE_MIN_LENGTH}
            >
              {verifyCodeMutation.isPending ? 'Вход…' : 'Войти'}
            </button>

            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col gap-4">
              <button
                type="button"
                className="group flex items-center gap-2 text-sm text-gray-500 hover:text-[#222D75] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => {
                  setStep(1);
                  setReceivedCode('');
                  setCode('');
                  setError('');
                }}
                disabled={requestCodeMutation.isPending || verifyCodeMutation.isPending}
              >
                Изменить номер телефона
              </button>

              <button
                type="button"
                className="group flex items-center gap-2 text-sm text-gray-500 hover:text-[#222D75] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleResendCode}
                disabled={resendCooldown > 0 || requestCodeMutation.isPending}
              >
                {resendCooldown > 0
                  ? `Отправить код повторно через ${resendCooldown} с`
                  : requestCodeMutation.isPending
                    ? 'Отправка…'
                    : 'Отправить код повторно'}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="login-page__error">
            {error}
          </div>
        )}
      </div>

      {/* U-ON отключён: вход снова через SMS-личный кабинет.
      <div className="w-[200px] p-[10px] m-auto">
        <form
          action="https://id70343.u-on.ru/login.php"
          method="POST"
          target="_blank"
          className="flex flex-col gap-3"
        >
          <div>
            <input
              type="email"
              name="login"
              placeholder="Введите e-mail"
              className="
          w-full
          rounded-md
          border
          border-gray-300
          px-3
          py-2
          text-sm
          outline-none
          transition
          focus:border-cyan-400
          focus:ring-2
          focus:ring-cyan-200
        "
            />
          </div>

          <div>
            <input
              type="password"
              name="password"
              placeholder="Введите пароль"
              className="
          w-full
          rounded-md
          border
          border-gray-300
          px-3
          py-2
          text-sm
          outline-none
          transition
          focus:border-cyan-400
          focus:ring-2
          focus:ring-cyan-200
        "
            />
          </div>

          <button
            type="submit"
            name="sbm"
            className="
        rounded-md
        bg-green-600
        px-4
        py-2
        text-sm
        font-medium
        text-white
        transition
        hover:bg-green-700
        active:scale-[0.98]
      "
          >
            Войти
          </button>
        </form>
      </div>
      */}
    </div>
  );
};

export default LoginPage;