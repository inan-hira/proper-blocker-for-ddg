/**
 * Handle menus.
 */

import {message} from "../lib/i18n.js";
import {addHost, normaliseHost} from "../lib/storage.js";

/**
 * The URL patterns.
 *
 * @type {object}
 */
const URL_PATTERNS = {
	document: '*://*.duckduckgo.com/*',
	linkTarget: '*://*/*',
}

/**
 * ID for the hide link menu.
 *
 * @type {string}
 */
const HIDE_MENU_ID = 'hideLink';

/**
 * ID for the options menu.
 *
 * @type {string}
 */
const OPTIONS_MENU_ID = 'openOptions';

// Create the menus.
browser.runtime.onInstalled.addListener(() => {
	browser.menus.create({
		id: HIDE_MENU_ID,
		title: message('menusHideSiteMenuText'),
		contexts: ['link'],
		documentUrlPatterns: [URL_PATTERNS.document],
		targetUrlPatterns: [URL_PATTERNS.linkTarget],
	});
	browser.menus.create({
		id: OPTIONS_MENU_ID,
		title: message('menusAddonOptionsMenuText'),
		contexts: ['all'],
		documentUrlPatterns: [URL_PATTERNS.document],
	});
});

// Event listeners.
browser.menus.onClicked.addListener(async ({menuItemId, linkUrl}) => {
	try {
		if (menuItemId === OPTIONS_MENU_ID) {
			await browser.runtime.openOptionsPage();
		} else if (menuItemId === HIDE_MENU_ID) {
			await addHost(normaliseHost(linkUrl));
		}
	} catch (error) {
		console.log(error);
	}
});
