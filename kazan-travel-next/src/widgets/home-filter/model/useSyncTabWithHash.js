import { useEffect } from 'react';
import { useHomeFilterStore } from './store';

const tabToHash = {
    flight: 'tab-0',
    hotel: 'tab-1',
    train: 'tab-2',
    cruise: 'tab-3',
};

const hashToTab = {
    'tab-0': 'flight',
    'tab-1': 'hotel',
    'tab-2': 'train',
    'tab-3': 'cruise',
};

export const useSyncTabWithHash = () => {
    const { activeTab, actions } = useHomeFilterStore();

    // При монтировании — читаем hash
    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (hash && hash in hashToTab) {
            actions.setActiveTab(hashToTab[hash]);
        }
    }, []);

    // При смене таба — обновляем hash
    useEffect(() => {
        const newHash = tabToHash[activeTab];
        if (window.location.hash.slice(1) !== newHash) {
            window.history.pushState(null, '', `#${newHash}`);
        }
    }, [activeTab]);
};