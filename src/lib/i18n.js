/**
 * Internationalisation helpers.
 *
 * I18n-aware attributes:
 * 
 * - data-i18n="key": `textContent`.
 * - data-i18n-title="key": `title` attribute.
 * - data-i18n-aria-label="key": `aria-label` attribute.
 * - data-i18n-placeholder="key": `placeholder` attribute.
 */

/**
 * Data attribute to HTML attribute lookup table.
 *
 * @type {{i18nTitle: string, i18nAriaLabel: string, i18nPlaceholder: string}}
 */
const ATTRIBUTES = {
	i18nTitle: 'title',
	i18nAriaLabel: 'aria-label',
	i18nPlaceholder: 'placeholder',
}

/**
 * Returns the translated message, or the key if the message is missing.
 *
 * @param {string} key - The translation key from the `messages.json` file.
 * @param {string[]} substitutions - Substitute values for dynamic messages.
 *
 * @returns {string} - The translation or the key.
 */
export const message = (key, substitutions = []) => {
	return browser.i18n.getMessage(key, substitutions) || key;
}

/**
 * Translates all elements with i18n attributes within the root, including the
 * root itself.
 *
 * @param {Document|DocumentFragment|Element} root
 */
export const localise = (root = document) => {
	// Select all elements that could be localised.
	const elements = [
		...root.querySelectorAll('[data-i18n], [data-i18n-title], [data-i18n-aria-label], [data-i18n-placeholder]'),
	];
	if (root instanceof Element) {
		elements.unshift(root);
	}
	
	for (const element of elements) {
		// Translate the text content of the element.
		if (element.dataset.i18n) {
			element.textContent = message(element.dataset.i18n);
		}
		// Translate the attributes.
		for (const [dataKey, attribute] of Object.entries(ATTRIBUTES)) {
			if (element.dataset[dataKey]) {
				element.setAttribute(attribute, message(element.dataset[dataKey]));
			}
		}
	}
};

/**
 * Sets the document's `lang` and `dir` attributes along with the title and
 * localises the page.
 *
 * @param {string} titleKey
 */
export const localisePage = (titleKey) => {
	// Force the document to use the provided locale instead of the hardcoded
	// values.
	document.documentElement.lang = browser.i18n.getMessage('locale') || 'en';
	document.documentElement.dir = browser.i18n.getMessage('localeDir') || 'ltr';
	document.title = message(titleKey);
	localise(document);
};
