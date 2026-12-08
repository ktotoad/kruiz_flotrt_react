"use client";

import React from 'react';
import Filter from '@/widgets/tour-filter';
import ResultsToolbar from '@/widgets/tour-results-toolbar';
import Cards from '@/widgets/tour-cards';
import { CruisesToursTabs } from '@/shared/ui/cruises-tours-tabs/CruisesToursTabs';

const Tours = () => {
    return (
        <main id="page" className="page">
            <div className="container">
                <CruisesToursTabs />
            </div>
            <Filter></Filter>
            <ResultsToolbar></ResultsToolbar>
            <div id="tours-results">
                <Cards></Cards>
            </div>
        </main>
    );
};

export default Tours;