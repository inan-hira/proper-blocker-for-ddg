/**
 * Hide search results for the hostnames that are saved to the storage.
 */

import {getHosts, onHostsChanged} from "../lib/storage.js";

/**
 * Selectors for DuckDuckGo search results markup. These might need an update
 * if DDG makes changes to their layout.
 *
 * @type {{result: string, link: string}}
 */
const SELECTORS = {
	result: 'li[data-layout="organic"]',
	link: 'a[data-testid="result-title-a"]',
}

/**
 * Data attribute for the results hidden by the add-on.
 *
 * @type {string}
 */
const HIDDEN_ATTRIBUTE = 'data-pbfddg-hidden';

// Hidden hosts set.
let hiddenHosts = new Set();

const isHostHidden = (hostname, hiddenHosts) => {
	// Sanitise the hostname by removing trailing `.` and splitting into labels.
	const labels = hostname.toLowerCase()
		.replace(/\.$/, '')
		.split('.');
	// Compare the hostnames, starting with the subdomains, for example compares
	// the blog.example.com first, then example.com.
	return labels.some((_, index) => {
		return hiddenHosts.has(labels.slice(index).join('.'));
	})
}

/**
 * Handles the hiding or showing of results on the page. Results are only
 * marked, rather than being removed, as DDG's scripts manage these elements.
 */
const updateResults = () => {
	for (const result of document.querySelectorAll(SELECTORS.result)) {
		const link = result.querySelector(SELECTORS.link);
		result.toggleAttribute(HIDDEN_ATTRIBUTE, Boolean(link) && isHostHidden(link.hostname, hiddenHosts))
	}
}

const refresh = async () => {
	hiddenHosts = new Set(await getHosts());
	updateResults();
}

onHostsChanged(() => {
	refresh().catch((error) => {
		console.error(error);
	})
});

await refresh();

// The results are rendered by DDG's scripts, and more are added, such as when
// the next page of results are loaded.
new MutationObserver(updateResults).observe(document, {
	attributeFilter: ['href'],
	childList: true,
	subtree: true,
});

updateResults();
