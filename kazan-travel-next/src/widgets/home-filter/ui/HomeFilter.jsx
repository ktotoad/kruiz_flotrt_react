"use client";

// src/widgets/home-filter/ui/HomeFilter.jsx
import React from 'react';
import { TabsNavigation } from './TabsNavigation';

import CruiseFilter from './CrouiseFilter/CruiseFilter';
import TourFilter from './TourFilter/TourFilter';
import { useHomeFilterStore } from '../model/store';
import { useSyncTabWithHash } from '../model/useSyncTabWithHash';

const HomeFilter = () => {

    const { activeTab } = useHomeFilterStore();

    return (
        <div className="main__form-block form-block-main">
            <div className="form-block-main__body">
                <div data-tabs className="form-block-main__tabs _tab-init">
                    <TabsNavigation />

                    <div data-tabs-body className="form-block-main__tabs-content">
                        {activeTab === 'cruise' && <CruiseFilter />}
                        {activeTab === 'tour' && <TourFilter />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeFilter;