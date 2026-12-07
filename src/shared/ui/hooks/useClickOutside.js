import { useEffect } from 'react';

/** refOrRefs — один ref или массив ref; callback при клике вне всех переданных элементов */
export const useClickOutside = (refOrRefs, callback) => {
    const refs = Array.isArray(refOrRefs) ? refOrRefs : [refOrRefs];
    useEffect(() => {
        const handleClickOutside = (event) => {
            const isInside = refs.some((r) => r?.current?.contains(event.target));
            if (!isInside) callback();
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [refs, callback]);
};