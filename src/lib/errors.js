/**
 * Custom errors.
 */

/**
 * Custom class that provides an error object with translatable error
 * message.
 */
export class ProperBlockerError extends Error {
	constructor(key, substitutions = []) {
		super(key);
		this.name = 'ProperBlockerError';
		this.key = key;
		this.substitutions = substitutions;
	}
}
