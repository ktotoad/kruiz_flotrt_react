"use client";

import React from 'react';
import { HeroSlider } from "@/widgets/hero-swiper/";
import HomeFilter from "@/widgets/home-filter/";

const Hero = () => {
    return (
        <section className="page__main main">
            <div className="main__container container">
                <div className="main__wrap">
                    <div className="main__text-block">
                        <h1 className="main__title title">Отдых сложится</h1>
                        <div className="main__text"><span>Отдыхай, получай бонусы, трать их на следующую поездку</span></div>
                    </div>
                    {/* <HeroSlider /> */}
                </div>
                <HomeFilter />
            </div>
        </section>
    );
};

export default Hero;