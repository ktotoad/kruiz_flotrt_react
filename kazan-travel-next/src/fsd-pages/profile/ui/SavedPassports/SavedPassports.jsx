"use client";

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { IMaskInput } from 'react-imask';
import CustomSelect from '@/shared/ui/Select/CustomSelect';
import CustomDatePicker from '@/shared/ui/DatePicker/CustomDatePicker';
import Button from '../Button/Button';
import {
  fetchSavedPassports,
  createSavedPassport,
  updateSavedPassport,
  deleteSavedPassport,
} from '@/shared/api/savedPassportsApi';
import s from './SavedPassports.module.css';
import Loader from '@/widgets/loader';

const EMPTY_FOREIGN = {
  last_name_latin: '',
  first_name_latin: '',
  middle_name_latin: '',
  citizenship: 'RU',
  passport_series_number: '',
  passport_issue_date: '',
  passport_valid_until: '',
  passport_issued_by: '',
};

const EMPTY_FORM = {
  last_name: '',
  first_name: '',
  birth_date: '',
  gender: 'male',
  citizenship: 'RU',
  phone: '',
  email: '',
  address: '',
  passport_series_number: '',
  passport_issue_date: '',
  passport_valid_until: '',
  passport_issued_by: '',
  add_foreign_passport: false,
  foreign: { ...EMPTY_FOREIGN },
};

/** Гражданство: внутренний паспорт — подписи на русском */
const CITIZENSHIP_OPTIONS_RU = [
  { value: 'ru', label: 'Россия' },
  { value: 'by', label: 'Беларусь' },
  { value: 'kz', label: 'Казахстан' },
  { value: 'other', label: 'Другое' },
];

/** Загранпаспорт — подписи на английском (как в документе) */
const CITIZENSHIP_OPTIONS_EN = [
  { value: 'ru', label: 'Russia' },
  { value: 'by', label: 'Belarus' },
  { value: 'kz', label: 'Kazakhstan' },
  { value: 'other', label: 'Other' },
];

/** Показ кода гражданства заграна в карточке — на английском */
const citizenshipLabelEn = (code) => {
  if (!code) return '—';
  const k = String(code).toLowerCase();
  const found = CITIZENSHIP_OPTIONS_EN.find((o) => o.value === k);
  return found ? found.label : String(code);
};

/** YYYY-MM-DD → dd.mm.yyyy */
const isoToForm = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${d}.${m}.${y}` : '';
};

/** dd.mm.yyyy → YYYY-MM-DD */
const formToIso = (str) => {
  if (!str || typeof str !== 'string') return null;
  const parts = str.trim().split('.');
  if (parts.length !== 3) return null;
  const [dd, mm, yyyy] = parts;
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
};

/** API → форма (внутренний паспорт + вложенный загран). */
const apiToFormData = (item) => {
  const fp = item.foreign_passport;
  return {
    last_name: item.last_name || '',
    first_name: item.first_name || '',
    birth_date: isoToForm(item.birth_date),
    gender: item.gender || 'male',
    citizenship: (item.citizenship || 'RU').toUpperCase(),
    phone: item.phone || '',
    email: item.email || '',
    address: item.address || '',
    passport_series_number: item.passport_series_number || '',
    passport_issue_date: isoToForm(item.passport_issue_date),
    passport_valid_until: isoToForm(item.passport_valid_until),
    passport_issued_by: item.passport_issued_by || '',
    add_foreign_passport: Boolean(fp),
    foreign: fp
      ? {
          last_name_latin: fp.last_name_latin || '',
          first_name_latin: fp.first_name_latin || '',
          middle_name_latin: fp.middle_name_latin || '',
          citizenship: (fp.citizenship || 'RU').toUpperCase(),
          passport_series_number: fp.passport_series_number || '',
          passport_issue_date: isoToForm(fp.passport_issue_date),
          passport_valid_until: isoToForm(fp.passport_valid_until),
          passport_issued_by: fp.passport_issued_by || '',
        }
      : { ...EMPTY_FOREIGN },
  };
};

/** Форма → payload API. */
const formToApi = (form, initial) => {
  const payload = {
    last_name: form.last_name.trim(),
    first_name: form.first_name.trim(),
    birth_date: formToIso(form.birth_date),
    gender: form.gender || 'male',
    citizenship: (form.citizenship || 'RU').toUpperCase().slice(0, 10),
    phone: form.phone.trim(),
    email: form.email.trim(),
    address: form.address.trim(),
    passport_series_number: form.passport_series_number.replace(/\s/g, ''),
    passport_issue_date: formToIso(form.passport_issue_date),
    passport_valid_until: formToIso(form.passport_valid_until),
    passport_issued_by: form.passport_issued_by.trim(),
  };

  if (form.add_foreign_passport) {
    const fn = form.foreign;
    payload.foreign_passport = {
      last_name_latin: fn.last_name_latin.trim(),
      first_name_latin: fn.first_name_latin.trim(),
      middle_name_latin: fn.middle_name_latin.trim(),
      citizenship: (fn.citizenship || 'RU').toUpperCase().slice(0, 10),
      passport_series_number: (fn.passport_series_number || '').replace(/\s/g, ''),
      passport_issue_date: formToIso(fn.passport_issue_date),
      passport_valid_until: formToIso(fn.passport_valid_until),
      passport_issued_by: fn.passport_issued_by.trim(),
    };
  } else if (initial?.id && initial.foreign_passport) {
    payload.foreign_passport = null;
  }

  return payload;
};

const latinLine = (fp) => {
  if (!fp) return '';
  const parts = [fp.last_name_latin, fp.first_name_latin, fp.middle_name_latin].filter(Boolean);
  return parts.join(' ');
};

const PassportCard = ({ passport, onEdit, onDelete }) => {
  const [deleting, setDeleting] = useState(false);
  const fp = passport.foreign_passport;

  const handleDelete = async () => {
    if (!window.confirm('Удалить этот паспорт?')) return;
    setDeleting(true);
    try {
      await onDelete(passport.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={`${s.pairRow} ${s.card}`}>
      <div className={s.cardHeader}>
        <div className={s.cardNameBlock}>
          <span className={s.cardName}>
            {passport.last_name} {passport.first_name}
          </span>
          {latinLine(fp) ? (
            <span className={s.cardNameLatin}>{latinLine(fp)}</span>
          ) : null}
        </div>
        <div className={s.cardActions}>
          <button type="button" className={s.cardBtn} onClick={() => onEdit(passport)}>
            Редактировать
          </button>
          <button
            type="button"
            className={`${s.cardBtn} ${s.deleteBtn}`}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? 'Удаление…' : 'Удалить'}
          </button>
        </div>
      </div>

      <div className={`${s.cardPanels} ${fp ? s.cardPanelsTwoCols : s.cardPanelsOneCol}`}>
        <div className={s.cardPanel}>
          <div className={s.panelTitle}>Паспорт РФ</div>
          <div className={s.cardGrid}>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Фамилия</span>
              <span className={s.fieldValue}>{passport.last_name || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Имя</span>
              <span className={s.fieldValue}>{passport.first_name || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Дата рождения</span>
              <span className={s.fieldValue}>{isoToForm(passport.birth_date) || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Пол</span>
              <span className={s.fieldValue}>
                {passport.gender === 'female' ? 'Женщина' : 'Мужчина'}
              </span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Гражданство</span>
              <span className={s.fieldValue}>{passport.citizenship || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Телефон</span>
              <span className={s.fieldValue}>{passport.phone || '—'}</span>
            </div>
            <div className={`${s.cardField} ${s.cardFieldWide}`}>
              <span className={s.fieldLabel}>Email</span>
              <span className={s.fieldValue}>{passport.email || '—'}</span>
            </div>
            <div className={`${s.cardField} ${s.cardFieldFull}`}>
              <span className={s.fieldLabel}>Адрес</span>
              <span className={s.fieldValue}>{passport.address || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Серия и номер</span>
              <span className={s.fieldValue}>{passport.passport_series_number || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Дата выдачи</span>
              <span className={s.fieldValue}>{isoToForm(passport.passport_issue_date) || '—'}</span>
            </div>
            <div className={s.cardField}>
              <span className={s.fieldLabel}>Действует до</span>
              <span className={s.fieldValue}>{isoToForm(passport.passport_valid_until) || '—'}</span>
            </div>
            <div className={`${s.cardField} ${s.cardFieldFull}`}>
              <span className={s.fieldLabel}>Кем выдан</span>
              <span className={s.fieldValue}>{passport.passport_issued_by || '—'}</span>
            </div>
          </div>
        </div>

        {fp ? (
          <div className={s.cardPanel}>
            <div className={s.panelTitle}>Загранпаспорт</div>
            <div className={s.cardGrid}>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Фамилия (латиница)</span>
                <span className={s.fieldValue}>{fp.last_name_latin || '—'}</span>
              </div>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Имя (латиница)</span>
                <span className={s.fieldValue}>{fp.first_name_latin || '—'}</span>
              </div>
              <div className={`${s.cardField} ${s.cardFieldWide}`}>
                <span className={s.fieldLabel}>Отчество (латиница)</span>
                <span className={s.fieldValue}>{fp.middle_name_latin || '—'}</span>
              </div>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Citizenship</span>
                <span className={s.fieldValue}>{citizenshipLabelEn(fp.citizenship)}</span>
              </div>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Серия и номер</span>
                <span className={s.fieldValue}>{fp.passport_series_number || '—'}</span>
              </div>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Дата выдачи</span>
                <span className={s.fieldValue}>{isoToForm(fp.passport_issue_date) || '—'}</span>
              </div>
              <div className={s.cardField}>
                <span className={s.fieldLabel}>Действует до</span>
                <span className={s.fieldValue}>{isoToForm(fp.passport_valid_until) || '—'}</span>
              </div>
              <div className={`${s.cardField} ${s.cardFieldFull}`}>
                <span className={s.fieldLabel}>Кем выдан</span>
                <span className={s.fieldValue}>{fp.passport_issued_by || '—'}</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const PassportForm = ({ initial, onSave, onCancel, saving }) => {
  const [form, setForm] = useState(initial ? apiToFormData(initial) : { ...EMPTY_FORM });

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const setForeign = (field, value) =>
    setForm((prev) => ({
      ...prev,
      foreign: { ...prev.foreign, [field]: value },
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formToApi(form, initial), initial?.id);
  };

  const toggleForeign = (checked) => {
    setForm((prev) => ({
      ...prev,
      add_foreign_passport: checked,
      foreign: checked ? { ...EMPTY_FOREIGN, ...prev.foreign } : { ...EMPTY_FOREIGN },
    }));
  };

  return (
    <form className={s.card} onSubmit={handleSubmit}>
      <div className={s.radioGroup}>
        <label className={s.radioOption}>
          <input
            className={s.radioInput}
            type="radio"
            value="male"
            checked={form.gender === 'male'}
            onChange={() => set('gender', 'male')}
          />
          <span className={s.radioText}>Мужчина</span>
        </label>
        <label className={s.radioOption}>
          <input
            className={s.radioInput}
            type="radio"
            value="female"
            checked={form.gender === 'female'}
            onChange={() => set('gender', 'female')}
          />
          <span className={s.radioText}>Женщина</span>
        </label>
      </div>

      <label className={s.foreignToggle}>
        <input
          type="checkbox"
          checked={form.add_foreign_passport}
          onChange={(e) => toggleForeign(e.target.checked)}
        />
        Добавить загранпаспорт
      </label>

      <div
        className={`${s.formPanels} ${form.add_foreign_passport ? s.formPanelsTwoCols : s.formPanelsOneCol} ${saving ? s.savingOverlay : ''}`}
      >
        <div className={s.formPanel}>
          <div className={s.formPanelTitle}>Паспорт РФ</div>
          <div className={s.formPanelGrid}>
            <div className={s.formControl}>
              <label className={s.formLabel}>Фамилия</label>
              <input
                type="text"
                className={s.formInput}
                placeholder="Кириллица"
                value={form.last_name}
                onChange={(e) => set('last_name', e.target.value)}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Имя</label>
              <input
                type="text"
                className={s.formInput}
                placeholder="Кириллица"
                value={form.first_name}
                onChange={(e) => set('first_name', e.target.value)}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Дата рождения</label>
              <CustomDatePicker
                value={form.birth_date}
                onChange={(date) => set('birth_date', date)}
                placeholder="дд.мм.гггг"
                className={s.formInput}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Гражданство</label>
              <CustomSelect
                placeholder="Выберите страну"
                value={form.citizenship.toLowerCase()}
                onChange={(val) => set('citizenship', val.toUpperCase())}
                options={CITIZENSHIP_OPTIONS_RU}
                className={`form-select ${s.selectTrigger}`}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Номер телефона</label>
              <IMaskInput
                mask="+{7} 000 000-00-00"
                className={s.formInput}
                placeholder="+7 999 999-99-99"
                value={form.phone}
                onAccept={(value) => set('phone', value)}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Электронная почта</label>
              <input
                type="email"
                className={s.formInput}
                placeholder="name@example.ru"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
              />
            </div>
            <div className={`${s.formControl} ${s.formControlWide}`}>
              <label className={s.formLabel}>Адрес проживания</label>
              <input
                type="text"
                className={s.formInput}
                placeholder="Введите адрес"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
              />
            </div>
            <div className={`${s.formControl} ${s.formControlWide}`}>
              <label className={s.formLabel}>Серия и номер паспорта РФ</label>
              <IMaskInput
                mask="0000 000000"
                className={s.formInput}
                placeholder="1234 567890"
                value={form.passport_series_number}
                onAccept={(value) => set('passport_series_number', value)}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Дата выдачи</label>
              <CustomDatePicker
                value={form.passport_issue_date}
                onChange={(date) => set('passport_issue_date', date)}
                placeholder="дд.мм.гггг"
                className={s.formInput}
              />
            </div>
            <div className={s.formControl}>
              <label className={s.formLabel}>Действует до</label>
              <CustomDatePicker
                value={form.passport_valid_until}
                onChange={(date) => set('passport_valid_until', date)}
                placeholder="дд.мм.гггг"
                className={s.formInput}
              />
            </div>
            <div className={`${s.formControl} ${s.formControlWide}`}>
              <label className={s.formLabel}>Кем выдан</label>
              <input
                type="text"
                className={s.formInput}
                placeholder="УФМС России по г. Москве..."
                value={form.passport_issued_by}
                onChange={(e) => set('passport_issued_by', e.target.value)}
              />
            </div>
          </div>
        </div>

        {form.add_foreign_passport ? (
          <div className={s.formPanel}>
            <div className={s.formPanelTitle}>Загранпаспорт</div>
            <div className={s.formPanelGrid}>
              <div className={s.formControl}>
                <label className={s.formLabel}>Фамилия (латиница)</label>
                <input
                  type="text"
                  className={s.formInput}
                  placeholder="IVANOV"
                  value={form.foreign.last_name_latin}
                  onChange={(e) => setForeign('last_name_latin', e.target.value)}
                />
              </div>
              <div className={s.formControl}>
                <label className={s.formLabel}>Имя (латиница)</label>
                <input
                  type="text"
                  className={s.formInput}
                  placeholder="IVAN"
                  value={form.foreign.first_name_latin}
                  onChange={(e) => setForeign('first_name_latin', e.target.value)}
                />
              </div>
              <div className={`${s.formControl} ${s.formControlWide}`}>
                <label className={s.formLabel}>Отчество (латиница)</label>
                <input
                  type="text"
                  className={s.formInput}
                  placeholder="IVANOVICH"
                  value={form.foreign.middle_name_latin}
                  onChange={(e) => setForeign('middle_name_latin', e.target.value)}
                />
              </div>
              <div className={s.formControl}>
                <label className={s.formLabel}>Citizenship</label>
                <CustomSelect
                  placeholder="Select country"
                  value={form.foreign.citizenship.toLowerCase()}
                  onChange={(val) => setForeign('citizenship', val.toUpperCase())}
                  options={CITIZENSHIP_OPTIONS_EN}
                  className={`form-select ${s.selectTrigger}`}
                />
              </div>
              <div className={`${s.formControl} ${s.formControlWide}`}>
                <label className={s.formLabel}>Серия и номер загранпаспорта</label>
                <IMaskInput
                  mask="00 0000000"
                  className={s.formInput}
                  placeholder="12 3456789"
                  value={form.foreign.passport_series_number}
                  onAccept={(value) => setForeign('passport_series_number', value)}
                />
              </div>
              <div className={s.formControl}>
                <label className={s.formLabel}>Дата выдачи</label>
                <CustomDatePicker
                  value={form.foreign.passport_issue_date}
                  onChange={(date) => setForeign('passport_issue_date', date)}
                  placeholder="дд.мм.гггг"
                  className={s.formInput}
                />
              </div>
              <div className={s.formControl}>
                <label className={s.formLabel}>Действует до</label>
                <CustomDatePicker
                  value={form.foreign.passport_valid_until}
                  onChange={(date) => setForeign('passport_valid_until', date)}
                  placeholder="дд.мм.гггг"
                  className={s.formInput}
                />
              </div>
              <div className={`${s.formControl} ${s.formControlWide}`}>
                <label className={s.formLabel}>Кем выдан</label>
                <input
                  type="text"
                  className={s.formInput}
                  placeholder="МВД ..."
                  value={form.foreign.passport_issued_by}
                  onChange={(e) => setForeign('passport_issued_by', e.target.value)}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className={s.formActions}>
        <Button type="submit" disabled={saving}>
          {saving ? 'Сохранение…' : initial ? 'Сохранить' : 'Добавить'}
        </Button>
        <button type="button" className={s.cardBtn} onClick={onCancel} disabled={saving}>
          Отмена
        </button>
      </div>
    </form>
  );
};

const SavedPassports = () => {
  const [passports, setPassports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingPassport, setEditingPassport] = useState(null);
  const formAnchorRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await fetchSavedPassports();
      setPassports(Array.isArray(data) ? data : data.results || []);
      setError('');
    } catch (err) {
      if (err?.status !== 401) {
        setError(err.message || 'Не удалось загрузить паспорта');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (editingPassport === null) return;
    const id = requestAnimationFrame(() => {
      formAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return () => cancelAnimationFrame(id);
  }, [editingPassport]);

  const handleSave = async (payload, id) => {
    setSaving(true);
    setError('');
    try {
      if (id) {
        await updateSavedPassport(id, payload);
      } else {
        await createSavedPassport(payload);
      }
      setEditingPassport(null);
      await load();
    } catch (err) {
      setError(err.message || 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteSavedPassport(id);
      setPassports((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message || 'Не удалось удалить');
    }
  };

  const handleEdit = (passport) => {
    setEditingPassport(passport);
  };

  return (
    <div className={s.section}>
      <div className={s.header}>
        <h2 className={s.title}>Сохранённые паспорта</h2>
        {editingPassport === null && (
          <button type="button" className={s.addBtn} onClick={() => setEditingPassport('new')}>
            + Добавить паспорт
          </button>
        )}
      </div>

      {error && <p className={s.error}>{error}</p>}

      {loading ? (
        <div className={s.empty}>
          <Loader variant="inline" />
        </div>
      ) : (
        <div className={s.list}>
          {passports.length === 0 && editingPassport === null && (
            <p className={s.empty}>
              Нет сохранённых паспортов. Нажмите «Добавить паспорт», чтобы создать.
            </p>
          )}

          {passports.map((p) => (
            <PassportCard key={p.id} passport={p} onEdit={handleEdit} onDelete={handleDelete} />
          ))}

          {editingPassport !== null && (
            <div ref={formAnchorRef} className={s.pairRow}>
              <PassportForm
                key={editingPassport === 'new' ? 'new' : editingPassport.id}
                initial={editingPassport === 'new' ? null : editingPassport}
                onSave={handleSave}
                onCancel={() => setEditingPassport(null)}
                saving={saving}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SavedPassports;
