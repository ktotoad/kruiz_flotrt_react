"use client";

import React, { useState, useRef } from 'react';
import { useClickOutside } from '@/shared/ui/hooks/useClickOutside';
import { useHomeFilterStore } from '../../model/store';

const popularDays = [3, 5, 7, 10, 12, 14, 21];

export const CruiseDaysInput = () => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    const { cruise, actions } = useHomeFilterStore();

    useClickOutside(wrapperRef, () => setIsOpen(false));

    const selectDays = (days) => {
        actions.updateCruise({ days: days });
        setIsOpen(false);
    };

    return (
        <div ref={wrapperRef} className={`form__block ${isOpen ? 'active' : ''}`}>
            <div className="form__input-block">
                <div className="form__input-body">
                    <label htmlFor="days-range" className="form__label">
                        Дней на круизе
                    </label>
                    <div className="form__input-row">
                        <input
                            type="text"
                            id="days-range"
                            placeholder="Количество дней"
                            value={cruise.days ? `${cruise.days} дней` : ''}
                            className="form__input input"
                            readOnly
                            onClick={() => setIsOpen(!isOpen)}
                        />
                    </div>
                </div>
                <div className="form__input-icon" onClick={() => setIsOpen(!isOpen)} />
            </div>

            {isOpen && (
                <div className="form__drop-body drop-body">
                    <ul className="drop-body__list">
                        {popularDays.map((days) => (
                            <li
                                key={days}
                                className="drop-body__item"
                                onClick={() => selectDays(days)}
                            >
                                <span>{days} дней</span>
                            </li>
                        ))}
                    </ul>

                    {/* Опционально: кастомное значение */}
                    <div className="drop-body__custom">
                        <input
                            type="number"
                            min="1"
                            placeholder="Другое"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = parseInt(e.target.value);
                                    if (val > 0) {
                                        selectDays(val);
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            )}

            <div className="error-message" data-htmlFor="days-range"></div>
        </div>
    );
};