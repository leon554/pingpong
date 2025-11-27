import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
    const readValue = () => {
        try {
            const item = localStorage.getItem(key);
            return item ? (JSON.parse(item) as T) : initialValue;
        } catch (error) {
            console.warn(`useLocalStorage: error reading key "${key}":`, error);
            return initialValue;
        }
    };

    const [value, setValue] = useState<T>(readValue);

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.warn(`useLocalStorage: error setting key "${key}":`, error);
        }
    }, [key, value]);

    return [value, setValue] as const;
}
