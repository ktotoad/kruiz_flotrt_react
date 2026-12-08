"use client";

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
import Agreement from '@/shared/ui/agreement';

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
      setSaveError(err.message || 'Не удалось сохранить');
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
          <Agreement />
        </Content>
        <Aside>
          <Contacts />
        </Aside>
      </Layout>
    </div>
  );
};

export default Personal;