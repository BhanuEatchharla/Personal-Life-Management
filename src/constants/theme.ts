import { STORAGE_KEYS } from '@/lib/storage/keys';

/**
 * Inlined in <head>: applies the saved theme before first paint so there is
 * never a flash of the wrong theme. Reads the same Local Storage key as the app.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${STORAGE_KEYS.preferences}')||'{}');var t=p&&p.theme||'system';var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;
