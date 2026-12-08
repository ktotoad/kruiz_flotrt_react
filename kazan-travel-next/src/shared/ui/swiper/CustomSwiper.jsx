"use client";

import { Swiper} from 'swiper/react';
import 'swiper/css';
import 'swiper/css/autoplay';
import 'swiper/css/effect-cards';

export const CustomSwiper = ({ children, navigation, ...props  }) => {
    return (
        <Swiper
            navigation={navigation ? navigation : false}
            {...props}
            >
            {children}
        </Swiper>
    );
};
