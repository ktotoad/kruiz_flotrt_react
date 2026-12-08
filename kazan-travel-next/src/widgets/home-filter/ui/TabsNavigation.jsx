"use client";

import React from 'react';
// import { useHomeFilterStore } from '../model/store';

// Табы «Круизы» и «Туры» скрыты, пока в поиске только круизы.
// const tabs = [
//     { key: 'cruise', label: 'Круизы', iconB: 'ship_b.svg', iconW: 'ship_w.svg' },
//     { key: 'tour', label: 'Туры', iconB: 'tour_b.svg', iconW: 'tour_b.svg' },
// ];

export const TabsNavigation = () => {
    // const { activeTab, actions } = useHomeFilterStore();

    return null;

    // return (
    //     <div data-tabs-titles className="form-block-main__tabs-navigation">
    //         {tabs.map((tab) => (
    //             <div
    //                 key={tab.key}
    //                 className={`form-block-main__tabs-title ${
    //                     activeTab === tab.key ? '_tab-active' : ''
    //                 }`}
    //                 onClick={() => actions.setActiveTab(tab.key)}
    //             >
    //                 <div className="form-block-main__icon">
    //                     <img
    //                         className="icon_b"
    //                         src={`assets/img/icons/tabs/${tab.iconB}`}
    //                         alt=""
    //                     />
    //                     <img
    //                         className="icon_w"
    //                         src={`assets/img/icons/tabs/${tab.iconW}`}
    //                         alt=""
    //                     />
    //                 </div>
    //                 <span>{tab.label}</span>
    //             </div>
    //         ))}
    //     </div>
    // );
};
