"use client";

import React from 'react';
import {ExamplesSlider} from "@/widgets/examples-swiper/index.js";

const Examples = () => {
    return (
        <section className="page__examples examples">
            <div className="examples__container container">
                <ExamplesSlider></ExamplesSlider>
            </div>
        </section>
    );
};

export default Examples;