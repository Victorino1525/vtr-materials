/** Prefix a file in public/ with Vite's base path (needed on GitHub Pages project sites). */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, "");
