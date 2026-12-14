import { useEffect, useRef, useState } from 'react';

export function RevealOnScroll({ children } : { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if(!el) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                observer.unobserve(el)
            }
        }, { threshold: 0.1 });

        observer.observe(el);
        return () => observer.disconnect();
    }, [])

    return (
        <div ref={ref} className={`reveal ${isVisible ? 'is-visible' : ''}`}>
            {children}
        </div>
    );
}