import { useEffect } from 'react';

export function useThemeStyles(stylesheets: string[], bodyClass = '', inlineCss = '') {
    useEffect(() => {
        const created: HTMLLinkElement[] = [];

        stylesheets.forEach((href) => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.dataset.themeCss = 'true';
            document.head.appendChild(link);
            created.push(link);
        });

        let styleEl: HTMLStyleElement | null = null;
        if (inlineCss) {
            styleEl = document.createElement('style');
            styleEl.dataset.themeCss = 'true';
            styleEl.textContent = inlineCss;
            document.head.appendChild(styleEl);
        }

        const prevClass = document.body.className;
        if (bodyClass) {
            document.body.className = bodyClass;
        }

        return () => {
            created.forEach((el) => el.remove());
            styleEl?.remove();
            document.body.className = prevClass;
        };
    }, [stylesheets.join('|'), bodyClass, inlineCss]);
}
