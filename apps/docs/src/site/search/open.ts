/** Opens the search box from anywhere on the site. */
export const SEARCH_EVENT = 'charlie:search';
export const openSearch = () => { window.dispatchEvent(new Event(SEARCH_EVENT)); };
