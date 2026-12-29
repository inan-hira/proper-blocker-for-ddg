import {ProperBlockerError} from "./errors.js";

/**
 * The prefix for the hostname record in the storage.
 *
 * @type {string}
 */
const PREFIX = 'host:';

/**
 * A set of allowed protocols.
 *
 * @type {Set<string>}
 */
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Matches a valid hostname label, such as "example" in "example.com".
 * Underscores are allowed, as some subdomains use them.
 *
 * @type {RegExp}
 */
const LABEL_PATTERN = /^[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?$/;

const getHostKey = (hostname) => {
	return `${PREFIX}${hostname}`;
}

/**
 * Reads all hidden hostname records from the storage.
 *
 * @returns {Promise<string[]>}
 */
export const getHosts = async () => {
	const allRecords = await browser.storage.local.get(null);
	return Object.keys(allRecords)
		.filter((key) => key.startsWith(PREFIX))
		.map((key) => key.slice(PREFIX.length))
		.sort();
}

/**
 * Adds a host name to the storage.
 *
 * @param {string} hostname
 *
 * @returns {Promise<void>}
 */
export const addHost = async (hostname) => {
	const key = getHostKey(hostname);
	const existing = await browser.storage.local.get(key);
	if (key in existing) {
		throw new ProperBlockerError('errorExistsMessage', [hostname]);
	}
	await browser.storage.local.set({ [key]: {hostname, addedAt: Date.now()}});
}

/**
 * Removes a hostname from the storage so that it is visible in the search
 * results.
 *
 * @param {string} hostname - The hostname to remove from the storage.
 *
 * @returns{Promise<void>}
 */
export const removeHost = (hostname) => {
	return browser.storage.local.remove(getHostKey(hostname));
}

/**
 * Normalises the given hostname or URL, by stripping it down to a hostname.
 *
 * @param {string} value - For example: "https://Example.com/about-us?page=1"
 *
 * @returns {string} - For example: "example.com"
 */
export const normaliseHost = (value) => {
	// Prepare the value text.
	const valueText = String(value ?? '').trim();
	// Prepare the Error helper. Cut the value text to a reasonable length, so
	// that we don't show a huge and scary error message.
	const invalidValue = () => {
		return new ProperBlockerError('errorInvalidMessage', [valueText.slice(0, 200)]);
	}

	// URL.
	let url;

	try {
		// Check if the value text is already a valid URL. If it is, use it to
		// build the URL object, otherwise add a protocol and make it a URL
		// first.
		url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(valueText) ? valueText : `https://${valueText}`);
	} catch {
		throw invalidValue();
	}

	// Throw, if the URL doesn't use an allowed protocol.
	if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
		throw invalidValue();
	}

	// Remove wildcards, trailing dots and "www.". Keep "www." if only a single
	// label would be left, so that "www.com" doesn't become "com".
	const hostname = url.hostname
		.replace(/^\*\./, '')
		.replace(/\.$/, '')
		.replace(/^www\.(?=.+\.)/, '');
	const labels = hostname.split('.');

	// Throw, if it's a single label, such as "com", or has an invalid label.
	if (labels.length < 2 || !labels.every((label) => LABEL_PATTERN.test(label))) {
		throw invalidValue();
	}

	return hostname;
}

/**
 * Calls the callback in whenever the hidden hosts change.
 *
 * @param {function(): void} callback
 */
export const onHostsChanged = (callback) => {
	browser.storage.onChanged.addListener((changes, area) => {
		if (area === 'local' && Object.keys(changes).some((key) => key.startsWith(PREFIX))) {
			callback();
		}
	});
}
