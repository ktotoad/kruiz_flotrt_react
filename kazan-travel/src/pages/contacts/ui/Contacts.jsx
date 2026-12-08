import React from "react";
import { Helmet } from "react-helmet-async";
import { TelegramIcon, YoutubeIcon, VkIcon, WhatsappIcon } from "./icons";
import styled from "./Contacts.module.css";
import ContactsLogo from '/assets/img/profile/consult.svg'

const Contacts = () => {
  console.log("contacts");

  return (
    <>
      <Helmet>
        {/* Основные мета-теги */}
        <title>Контакты — Горящие туры, круизы, отели</title>
        <meta
          name="description"
          content="Свяжитесь с нами по телефону +7 (985) 688-26-01 или по почте cornerservicemsk@yandex.ru. Экстренная связь, поддержка 24/7, вопросы по турам и круизам."
        />
        <meta
          name="keywords"
          content="контакты, телефон поддержки, экстренная связь, горящие туры, круизы, отели"
        />
        <meta name="robots" content="index, follow" />
        {/* Canonical — защита от дублирования */}
        <link rel="canonical" href="https://kuda.ru/contacts" />
        {/* Open Graph (Facebook, VK, Telegram и т.д.) */}
        <meta
          property="og:title"
          content="Контакты — Горящие туры, круизы, отели"
        />
        <meta
          property="og:description"
          content="Телефон экстренной связи: +7 (985) 688-26-01. Email: info@kuda.ru. Мы всегда на связи!"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://kuda.ru/contacts" />
        <meta
          property="og:image"
          content="https://kuda.ru/og-contacts.jpg"
        />{" "}
        {/* подставь реальную картинку */}
        <meta
          property="og:image:alt"
          content="Контакты — поддержка клиентов"
        />
                <meta property="og:locale" content="ru_RU" />
        {/* Twitter Cards */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Контакты" />
        <meta
          name="twitter:description"
          content="Телефон: +7 (985) 688-26-01 | Email: info@kuda.ru"
        />
        <meta name="twitter:image" content="https://kuda.ru/og-contacts.jpg" />
        {/* Мобильная оптимизация */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="format-detection" content="telephone=no" />
        {/* Structured Data — JSON-LD для Google (локальный бизнес + контакты) */}
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "Organization",
                        "url": "https://kuda.ru",
                        "contactPoint": [
              {
                "@type": "ContactPoint",
                "telephone": "+7-985-688-26-01",
                "contactType": "customer service",
                "areaServed": "RU",
                "availableLanguage": ["Russian"],
                "email": "cornerservicemsk@yandex.ru"
              }
            ],
            "sameAs": [
              "https://t.me/kuda_ru",
              "https://vk.com/kuda_ru",
              "https://youtube.com/@kuda_ru",
              "https://wa.me/79856882601"
            ]
          }
        `}</script>
      </Helmet>

      <div className={`${styled.contacts} container`}>
        <div className={styled.hero}>
          <h2 className={styled.hero__title}>Контакты</h2>
          <p className={styled.hero__description}>
            Телефон для экстренных случаев
          </p>
          <a className={styled.hero__tel} href="tel:+79856882601">
            +7 (985) 688-26-01
          </a>

          <div className={styled.details}>
            <ul className={styled.social__icons}>
              <li className={styled.social__icon}>
                <a
                  href=""
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram"
                >
                  <TelegramIcon />
                </a>
              </li>
              <li className={styled.social__icon}>
                <a
                  href=""
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                >
                  <YoutubeIcon />
                </a>
              </li>
              <li className={styled.social__icon}>
                <a
                  href=""
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="ВКонтакте"
                >
                  <VkIcon />
                </a>
              </li>
              <li className={styled.social__icon}>
                <a
                  href=""
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                >
                  <WhatsappIcon />
                </a>
              </li>
            </ul>

            <a
              className={styled.email}
              href="mailto:info@kuda.ru"
            >
              info@kuda.ru
            </a>
          </div>
        </div>
        <div className={styled.help}>
          <div className={styled.help__header}>
            <div className={styled.help__headerWrap}>
              <div className={styled.help__logo}>
                <img className={styled.help__image} src={ContactsLogo} alt="Контакты" />
              </div>
              <div className={styled.help__inner}>
                <div className={styled.help__title}>Нужна помощь прямо сейчас?</div>
                <div className={styled.help__text}>Оставьте заявку — менеджер свяжется в течение 30 минут (в рабочее время).</div>
              </div>
            </div>

            <div className={styled.help__form}>

       
              <div className="w-full lg:w-[215px]">
                <div className="relative h-[78px]">
                  <input
                    type="text"
                    placeholder="Валерия"
                    className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#FFF] text-[#000] text-[16px] font-normal appearance-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF] placeholder-[#ADB7C0]"
                  />
                  <label className="absolute left-5 top-4 text-[14px] font-medium text-[#000] pointer-events-none">
                    Представьтесь
                  </label>
                </div>
              </div>

    
              <div className="w-full lg:w-[215px]">
                <div className="relative h-[78px]">
                  <input
                    type="text"
                    placeholder="+7 937 382-03-24"
                    className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#FFF] text-[#000] text-[16px] font-normal appearance-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF] placeholder-[#ADB7C0]"
                  />
                  <label className="absolute left-5 top-4 text-[14px] font-medium text-[#000] pointer-events-none">
                    Номер телефона
                  </label>
                </div>
              </div>

   
              <div className="w-full lg:w-[215px]">
                <div className="relative h-[78px]">
                  <input
                    type="email"
                    placeholder="myname@mail.com"
                    className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#FFF] text-[#000] text-[16px] font-normal appearance-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF] placeholder-[#ADB7C0]"
                  />
                  <label className="absolute left-5 top-4 text-[14px] font-medium text-[#000] pointer-events-none">
                    Электронная почта
                  </label>
                </div>
              </div>


              <div className="w-full lg:flex-1 lg:w-auto min-w-[200px]">
                <div className="relative h-[78px]">
                  <input
                    type="text"
                    placeholder="Москва, ул..."
                    className="w-full h-full px-5 py-[20px] pt-[40px] rounded-[22px] bg-[#FFF] text-[#000] text-[16px] font-normal appearance-none border border-[#E8EDF2] transition-colors duration-200 hover:border-[#D0D7DE] focus:border-[#00D5FF] placeholder-[#ADB7C0]"
                  />
                  <label className="absolute left-5 top-4 text-[14px] font-medium text-[#000] pointer-events-none">
                    Сообщение
                  </label>
                </div>
              </div>
            </div>


            <div className={styled.help__bottom}>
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

              <button className={`w-[252px] btn-primary flex-shrink-0`}>
                Отправить заявку
              </button>
            </div>





          </div>
        </div>
      </div>
    </>
  );
};

export default Contacts;
