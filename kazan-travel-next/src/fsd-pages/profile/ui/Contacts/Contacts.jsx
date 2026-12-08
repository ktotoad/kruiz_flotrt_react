"use client";

import styled from './Contacts.module.css'
const ContactsLogo = "/assets/img/profile/consult.svg";
import { WhatsAppIcon, TelegramIcon, MaxIcon } from '../icons';
const Contacts = () => {
  return (
    <div className={styled.contacts}>
        <div className={styled.contacts__logo}><img className={styled.contacts__logoImage} src={ContactsLogo} alt="" /></div>
        <div className={styled.contacts__desc}>Поможем вам с бронированием и личным кабинетом с 10:00 до 19:00</div>
        <a className={styled.contacts__tel} href="tel:89625496901">8 962 549-69-01</a>
        <ul className={styled.messengers}>
            <li className={styled.messenger}>
                <a href="" className={styled.messenger__link} style={{background: "rgba(50, 217, 81, 1)"}}>
                    <div className={styled.messenger__logo}><WhatsAppIcon/></div>
                    <p className={styled.messenger__name}>WhatsApp</p>
                </a>
            </li>
            <li className={styled.messenger}>
                <a href="" className={styled.messenger__link} style={{background: "rgba(38, 165, 228, 1)"}}>
                    <div className={styled.messenger__logo}><TelegramIcon/></div>
                    <p className={styled.messenger__name}>Telegram</p>
                </a>
            </li>
            <li className={styled.messenger}>
                <a href="" className={styled.messenger__link} style={{background: "rgba(33, 117, 243, 1)"}}>
                    <div className={styled.messenger__logo}><MaxIcon/></div>
                    <p className={styled.messenger__name}>MAX</p>
                </a>
            </li>
        </ul>
    </div>
  )
}

export default Contacts