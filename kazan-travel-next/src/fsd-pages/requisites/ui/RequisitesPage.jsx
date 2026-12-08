"use client";

import React from 'react';
import './RequisitesPage.css';

/**
 * Статическая страница реквизитов юридического лица ООО "КУДА.РУ"
 */
const RequisitesPage = () => {
  const excerptUrl = 'https://focus.kontur.ru/excerpt/1251600056553/R-toa3rrY9WrS-BUo63teFxBh-XGED3qZtwJY/';

  return (
    <main id="page" className="page">
      <section className="page__requisites requisites">
        <div className="requisites__container container">
          <header className="requisites__header">
            <h1 className="requisites__title title">Реквизиты</h1>
            <p className="requisites__subtitle">Сведения о юридическом лице</p>
          </header>

          <div className="requisites__intro">
            <p className="requisites__company-name">
              ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ «КУДА.РУ»
            </p>
            <p>
              <strong>ОГРН</strong> 1251600056553 &nbsp;|&nbsp; <strong>ИНН/КПП</strong> 1655511819/165501001
            </p>
            {/* <p className="requisites__status">
              По состоянию в Контур.Фокус на 09.02.2026: действующее
            </p> */}
          </div>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Наименование</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Полное наименование на русском языке</td>
                  <td className="requisites__cell-value">ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ «КУДА.РУ»</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Сокращенное наименование на русском языке</td>
                  <td className="requisites__cell-value">ООО «КУДА.РУ»</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Место нахождения юридического лица</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Субъект Российской Федерации</td>
                  <td>РЕСПУБЛИКА ТАТАРСТАН (ТАТАРСТАН)</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Район / округ</td>
                  <td>Г.О. ГОРОД КАЗАНЬ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Населенный пункт</td>
                  <td>КАЗАНЬ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Адрес юридического лица в структуре ФИАС (ГАР)</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Почтовый индекс</td>
                  <td>420097</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Субъект Российской Федерации</td>
                  <td>РЕСПУБЛИКА ТАТАРСТАН (ТАТАРСТАН)</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Район / округ</td>
                  <td>Г.О. ГОРОД КАЗАНЬ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Населенный пункт</td>
                  <td>Г КАЗАНЬ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Улица</td>
                  <td>УЛ ЗИНИНА</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Здание</td>
                  <td>Д. 15</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Помещение</td>
                  <td>ПОМЕЩ. 1</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Адрес юридического лица в структуре КЛАДР</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Почтовый индекс</td>
                  <td>420097</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Субъект Российской Федерации</td>
                  <td>РЕСПУБЛИКА ТАТАРСТАН (ТАТАРСТАН)</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Город</td>
                  <td>Г. КАЗАНЬ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Улица</td>
                  <td>УЛ. ЗИНИНА</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Дом</td>
                  <td>Д. 15</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Офис (квартира)</td>
                  <td>ПОМЕЩ. 1</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения о регистрации</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Способ образования</td>
                  <td>Создание юридического лица</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ОГРН</td>
                  <td>1251600056553</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Дата присвоения ОГРН</td>
                  <td>30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения о регистрирующем органе по месту нахождения юридического лица
            </h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Наименование</td>
                  <td>Межрайонная инспекция Федеральной налоговой службы № 18 по Республике Татарстан</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Адрес</td>
                  <td>420054, г. Казань, ул. Владимира Кулагина, 1</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения об учете в налоговом органе</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">ИНН</td>
                  <td>1655511819</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">КПП</td>
                  <td>165501001</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Дата постановки на учет</td>
                  <td>30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Наименование налогового органа</td>
                  <td>Межрайонная инспекция Федеральной налоговой службы № 14 по Республике Татарстан</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>2251603078956, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения об уставном капитале / складочном капитале / уставном фонде / паевом фонде
            </h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Вид</td>
                  <td>УСТАВНЫЙ КАПИТАЛ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Размер (в рублях)</td>
                  <td>100 000</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи</td>
                  <td>1251600056553, 30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения о лице, имеющем право без доверенности действовать от имени юридического лица</h2>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ сведений о данном лице</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Фамилия</td>
                  <td>Давлетшин</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Имя</td>
                  <td>Ильфат</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Отчество</td>
                  <td>Газимович</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ИНН</td>
                  <td>165715580695</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Должность</td>
                  <td>ГЕНЕРАЛЬНЫЙ ДИРЕКТОР</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Пол</td>
                  <td>женский</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Гражданство</td>
                  <td>Гражданин Российской Федерации</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения об участниках / учредителях юридического лица</h2>
            <p className="requisites__note">
              Исходя из п. 1 ст. 5 № 129-ФЗ (в ред. Федерального закона от 27.10.2020 № 350-ФЗ, вступившего в силу 26.04.2021) в Едином государственном реестре юридических лиц в отношении акционерных обществ содержатся сведения о том, что общество состоит из единственного участника (акционера), и сведения о таком участнике. До вступления в силу указанных изменений в отношении акционерных обществ в ЕГРЮЛ вносились сведения об учредителях на момент создания юридического лица, при этом внесение сведений об акционерах не предусматривалось
            </p>

            <h3 className="requisites__subsection-title">1</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Фамилия</td>
                  <td>БАРЫШЕВА</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Имя</td>
                  <td>ЮЛИЯ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Отчество</td>
                  <td>БОРИСОВНА</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ИНН</td>
                  <td>165715580695</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ сведений о данном лице</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Пол</td>
                  <td>женский</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Гражданство</td>
                  <td>Гражданин Российской Федерации</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Номинальная стоимость доли (в рублях)</td>
                  <td>90 000</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Размер доли (в процентах)</td>
                  <td>90</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
              </tbody>
            </table>

            <h3 className="requisites__subsection-title">2</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Фамилия</td>
                  <td>КОЛЬГИН</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Имя</td>
                  <td>ВИТАЛИЙ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Отчество</td>
                  <td>ВИКТОРОВИЧ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ИНН</td>
                  <td>164413705882</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ сведений о данном лице</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Пол</td>
                  <td>мужской</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Гражданство</td>
                  <td>Гражданин Российской Федерации</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Номинальная стоимость доли (в рублях)</td>
                  <td>10 000</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Размер доли (в процентах)</td>
                  <td>10</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения о видах экономической деятельности по Общероссийскому классификатору видов экономической деятельности</h2>

            <h3 className="requisites__subsection-title">Сведения об основном виде деятельности</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">Код и наименование вида деятельности</td>
                  <td>79.11 Деятельность туристических агентств</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
              </tbody>
            </table>

            <h3 className="requisites__subsection-title">Сведения о дополнительных видах деятельности</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">1 Код и наименование вида деятельности</td>
                  <td>47.78.3 Торговля розничная сувенирами, изделиями народных художественных промыслов</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">2 Код и наименование вида деятельности</td>
                  <td>50.10.1 Перевозка пассажиров морскими судами заграничного плавания</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">3 Код и наименование вида деятельности</td>
                  <td>52.23.19 Деятельность вспомогательная прочая, связанная с воздушным транспортом</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">4 Код и наименование вида деятельности</td>
                  <td>73.11 Деятельность рекламных агентств</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">5 Код и наименование вида деятельности</td>
                  <td>79.90 Услуги по бронированию прочие и сопутствующая деятельность</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">6 Код и наименование вида деятельности</td>
                  <td>82.30 Деятельность по организации конференций и выставок</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">7 Код и наименование вида деятельности</td>
                  <td>82.99 Деятельность по предоставлению прочих вспомогательных услуг для бизнеса, не включенная в другие группировки</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">8 Код и наименование вида деятельности</td>
                  <td>93.29 Деятельность по организации отдыха и развлечений прочая</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">9 Код и наименование вида деятельности</td>
                  <td>96.09 Предоставление прочих персональных услуг, не включенных в другие группировки</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения в ЕГРЮЛ записи, содержащей указанные сведения</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="requisites__section">
            <h2 className="requisites__section-title">Сведения о записях, внесенных в Единый государственный реестр юридических лиц</h2>

            <h3 className="requisites__subsection-title">1</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения записи в ЕГРЮЛ</td>
                  <td>1251600056553<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Причина внесения записи в ЕГРЮЛ</td>
                  <td>Создание юридического лица</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Наименование регистрирующего органа, которым запись внесена в ЕГРЮЛ</td>
                  <td>Межрайонная инспекция Федеральной налоговой службы № 18 по Республике Татарстан</td>
                </tr>
              </tbody>
            </table>
            <h4 className="requisites__docs-title">Сведения о документах, представленных при внесении записи в ЕГРЮЛ</h4>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">1 Наименование документа</td>
                  <td>Р11001 ЗАЯВЛЕНИЕ О СОЗДАНИИ ЮЛ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Номер документа</td>
                  <td>50853А</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Дата документа</td>
                  <td>25.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">2 Наименование документа</td>
                  <td>ДОКУМЕНТ ОБ ОПЛАТЕ ГОСУДАРСТВЕННОЙ ПОШЛИНЫ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Номер документа</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Дата документа</td>
                  <td>24.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">3 Наименование документа</td>
                  <td>ПРОТОКОЛ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">4 Наименование документа</td>
                  <td>26.2-1 УВЕДОМЛЕНИЕ О ПЕРЕХОДЕ НА УПРОЩЕННУЮ СИСТЕМУ НАЛОГООБЛОЖЕНИЯ</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">5 Наименование документа</td>
                  <td>УЧРЕДИТЕЛЬНЫЙ ДОКУМЕНТ ЮЛ</td>
                </tr>
              </tbody>
            </table>

            <h3 className="requisites__subsection-title">2</h3>
            <table className="requisites__table">
              <tbody>
                <tr>
                  <td className="requisites__cell-label">ГРН и дата внесения записи в ЕГРЮЛ</td>
                  <td>2251603078956<br />30.12.2025</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Причина внесения записи в ЕГРЮЛ</td>
                  <td>Представление сведений об учете юридического лица в налоговом органе</td>
                </tr>
                <tr>
                  <td className="requisites__cell-label">Наименование регистрирующего органа, которым запись внесена в ЕГРЮЛ</td>
                  <td>Межрайонная инспекция Федеральной налоговой службы № 18 по Республике Татарстан</td>
                </tr>
              </tbody>
            </table>
          </section>

          <footer className="requisites__footer">
            <p className="requisites__disclaimer">
              Информационная выписка из ЕГРЮЛ ФНС России (сформирована в сервисе Контур.Фокус по состоянию на 09.02.2026).
            </p>
            <a
              href={excerptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="requisites__link"
            >
              Ссылка на выписку в Контур.Фокус
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
};

export default RequisitesPage;
