import React, { useEffect, useState } from 'react';
import Layout from '../ui/Layout/Layout';
import Content from '../ui/Content/Content';
import Aside from '../ui/Aside/Aside';
import PersonalDataForm from '../ui/PersonalDataForm/PersonalDataForm';
import SavedPassports from '../ui/SavedPassports/SavedPassports';
import Contacts from '../ui/Contacts/Contacts';
import Button from "../ui/Button/Button";
import { useAuthStore } from '@/shared/store/useAuthStore';
import { useProfileStore } from '@/pages/profile/model/useProfileStore';
import { updateProfile } from '@/shared/api/authApi';
import styles from './Personal.module.css';

const ALLOWED_EMAIL_TLDS = new Set([
  'ru', 'rf', 'su', 'by', 'kz', 'ua', 'md', 'am', 'az', 'ge', 'kg', 'tj', 'tm', 'uz',
  'com', 'org', 'net', 'info', 'biz', 'io', 'co', 'me',
]);


const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const isValidTld = (tld) => {
  if (!tld) return false;
  return ALLOWED_EMAIL_TLDS.has(tld.toLowerCase());
};

const formDateToApi = (str) => {
  if (!str || typeof str !== 'string') return null;
  const parts = str.trim().split('.');
  if (parts.length !== 3) return null;
  const [d, m, y] = parts.map(Number);
  if (!d || !m || !y) return null;
  const month = String(m).padStart(2, '0');
  const day = String(d).padStart(2, '0');
  return `${y}-${month}-${day}`;
};

const Personal = () => {
  const { user, loadUser } = useAuthStore();
  const { formData, setBuyerFromProfile } = useProfileStore();
  const [saveStatus, setSaveStatus] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (user?.profile) {
      setBuyerFromProfile(user.profile);
    }
  }, [user?.profile, setBuyerFromProfile]);


  const validateBeforeSave = () => {
    const b = formData.buyer;
    const errors = {};

    const email = b.email?.trim() || '';

    if (!email) {
      errors.email = 'Введите email';
    } else if (!email.includes('@')) {
      errors.email = 'Email должен содержать @';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Некорректный формат e-mail';
    } else {

      const tld = email.split('.').pop()?.toLowerCase();
      if (tld && !isValidTld(tld)) {
        errors.email = 'Недопустимая доменная зона';
      }
    }

    return errors;
  };

  const clearFieldError = (field) => {
    setFormErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      if (Object.keys(newErrors).length === 0) {
        setSaveError('');
        setSaveStatus(null);
      }
      return newErrors;
    });
  };

  const handleSave = async () => {
    const errors = validateBeforeSave();

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setSaveError('Укажите корректный email');
      setSaveStatus('error');

      setTimeout(() => {
        const emailField = document.querySelector(`[data-field="buyer-email"]`);
        if (emailField) {
          emailField.scrollIntoView({ behavior: 'smooth', block: 'center' });
          emailField.classList.add('error-highlight');
          setTimeout(() => emailField.classList.remove('error-highlight'), 2500);
        }
      }, 100);
      return;
    }

    setFormErrors({});
    setSaveError('');

    const b = formData.buyer;
    const payload = {
      last_name: b.lastName?.trim() || '',
      first_name: b.firstNameLatin?.trim() || '',
      birth_date: formDateToApi(b.birthDate),
      gender: b.sex === 'female' ? 'female' : 'male',
      citizenship: (b.citizenship || 'ru').toUpperCase().slice(0, 10),
      phone: b.phone?.replace(/\D/g, '')?.slice(-10) ? b.phone?.trim() : '',
      email: b.email?.trim() || '',
      address: b.address?.trim() || '',
      passport_series_number: (b.passportSerial || '').replace(/\s/g, ''),
      passport_issue_date: formDateToApi(b.passportIssueDate),
      passport_valid_until: formDateToApi(b.passportExpiryDate),
      passport_issued_by: b.passportAuthority?.trim() || '',
    };

    setSaveStatus('saving');

    try {
      await updateProfile(payload);
      await loadUser();
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      const msg = err.message || 'Не удалось сохранить';
      setSaveError(msg);
      if (/телефон|номер/i.test(msg)) {
        setFormErrors((prev) => ({ ...prev, phone: msg }));
      }
      setSaveStatus('error');
    }
  };

  return (
    <div className="personal container">
      <h1 className="profile__title">Личные данные</h1>
      <Layout>
        <Content>
          <PersonalDataForm
            buyer
            errors={formErrors}
            onFieldChange={clearFieldError}
          />

          <div className={styles.personal__save}>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
            >
              {saveStatus === 'saving' ? 'Сохранение изменений…' : 'Сохранить изменения'}
            </Button>
            {saveStatus === 'error' && saveError && (
              <p className={styles.personal__save_error}>{saveError}</p>
            )}
          </div>

          <SavedPassports />
          <div className="flex gap-2 max-w-[700px]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="peer sr-only"
              />
              <span className="relative w-[16px] h-[16px] min-w-[16px] min-h-[16px] bg-white border border-[#E8EDF2] rounded-[5px] 
         peer-checked:bg-[#212A33] peer-checked:border-[#212A33]
         transition-colors duration-200
         flex items-center justify-center flex-shrink-0
         peer-focus-visible:ring-2 peer-focus-visible:ring-[#00D5FF] peer-focus-visible:ring-offset-2">

                <svg viewBox="0 0 7.17578 5.32129" xmlns="http://www.w3.org/2000/svg" width="7.175781" height="5.321289" fill="none">
                  <path d="M0.753906 2.6396L2.64057 4.52626L6.42057 0.75293" fillRule="nonzero" stroke="rgb(255,255,255)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
                </svg>
              </span>

              <span className="text-[12px] text-[#ADB7C0] font-normal select-none leading-[1.2]">
                Я ознакомлен с условиями <span className="underline">договора оферты</span> о реализации туристического продукта и подтверждаю <span className="underline">согласие</span> на обработку персональных данных. <span className="underline">Политика обработки персональных данных</span>
              </span>
            </label>
          </div>
        </Content>
        <Aside>
          <Contacts />
        </Aside>
      </Layout>
    </div>
  );
};

export default Personal;