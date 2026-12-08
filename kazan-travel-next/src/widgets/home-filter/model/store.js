import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export const useHomeFilterStore = create(
    devtools(
        persist(
            (set) => ({
                activeTab: 'cruise', // 'flight' | 'hotel' | 'train' | 'cruise'

                oneWay: false, // «Обратный билет не нужен»

                // Данные для авиабилетов
                flight: {
                    from: 'Москва',
                    to: '',
                    dates: '',
                    passengers: {
                        adults: 1,
                        children: 0,
                        infants: 0,
                    },
                    cabinClass: 'economy',
                },

                // Данные для отелей
                hotel: {
                    location: '',
                    dates: '',
                    guests: {
                        adults: 1,
                        children: 0,
                    },
                },

                train: {
                    from: '',
                    to: '',
                    dates: '',
                    passengers: {
                        adults: 1,          // взрослые + дети >10
                        childrenWithSeat: 0, // до 10 лет, с местом
                        childrenNoSeat: 0,   // до 5 лет, без места
                    },
                },

                cruise: {
                    departure: '',        // Отправление (порт)
                    direction: '',        // Направление (маршрут)
                    days: '',             // Количество дней (строка или число)
                    dates: '',            // Даты отправления
                    passengers: {
                        adults: 1,
                        children: 0,
                        infants: 0,
                    },
                    cabinClass: 'economy',
                },


                actions: {
                    setActiveTab: (tab) =>
                        set({ activeTab: tab }, false, 'setActiveTab'),

                    setOneWay: (value) =>
                        set({ oneWay: value }, false, 'setOneWay'),

                    updateFlight: (payload) =>
                        set(
                            (state) => ({
                                flight: { ...state.flight, ...payload },
                            }),
                            false,
                            'updateFlight'
                        ),

                    updateHotel: (payload) =>
                        set(
                            (state) => ({
                                hotel: { ...state.hotel, ...payload },
                            }),
                            false,
                            'updateHotel'
                        ),

                    updateTrain: (payload) =>
                        set(
                            (state) => ({
                                train: { ...state.train, ...payload },
                            }),
                            false,
                            'updateTrain'
                        ),

                    updateCruise: (payload) =>
                        set(
                            (state) => ({
                                cruise: { ...state.cruise, ...payload },
                            }),
                            false,
                            'updateCruise'
                        ),
                },
            }),
            {
                name: 'home-filter-storage',
                partialize: (state) => ({
                    activeTab: state.activeTab,
                    oneWay: state.oneWay,
                    flight: state.flight,
                    hotel: state.hotel,
                }),
            }
        )
    )
);