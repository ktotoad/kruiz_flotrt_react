"use client";

import React from 'react'
import { Link } from '@/shared/lib/router'

const Agreement = () => {
    return (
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
         peer-focus-visible:ring-2 peer-focus-visible:ring-[#222D75] peer-focus-visible:ring-offset-2">

                    <svg viewBox="0 0 7.17578 5.32129" xmlns="http://www.w3.org/2000/svg" width="7.175781" height="5.321289" fill="none">
                        <path d="M0.753906 2.6396L2.64057 4.52626L6.42057 0.75293" fillRule="nonzero" stroke="rgb(255,255,255)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.500000" />
                    </svg>
                </span>

                <span className="text-[12px] text-[#ADB7C0] font-normal select-none leading-[1.2]">
                    Я ознакомлен с условиями <Link to="/public-offer" className="!underline">договора оферты </Link>
                    о реализации туристического продукта и подтверждаю <Link to="/policy" className="!underline">согласие </Link>
                    на обработку персональных данных. <Link to="/policy" className="!underline">Политика обработки персональных данных</Link>
                </span>
            </label>
        </div>
    );
};

export default Agreement;
