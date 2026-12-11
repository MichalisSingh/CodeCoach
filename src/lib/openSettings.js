// Anything outside the navbar (the Home hero's note) can open the settings menu at the
// sign-in button by dispatching this event.
export const OPEN_SETTINGS_EVENT = 'cc:open-settings';
export const openSettings = () => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
