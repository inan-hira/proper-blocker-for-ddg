/**
 * Functions for storage handling.
 */

import {getHosts, addHost, removeHost, normaliseHost} from '../lib/storage.js'
import {localisePage, message} from "../lib/i18n.js";
import {ProperBlockerError} from "../lib/errors.js";

// The latest rendered list of sites. Used to skip re-renders when there are
// no changes.
let renderedSnapshot = '';

/**
 * Displays a message for the given container.
 *
 * @param {Element} container - The section to display the message in.
 * @param {string} text - The message text.
 * @param {'success'|'error'} type - The type of the message.
 */
const displayMessage = (container, text, type = 'success') => {
	// Get the messages element of the container.
	const messageTarget = container.querySelector('.messages');
	// Clear all other messages in the document.
	for (const messages of document.querySelectorAll('.messages')) {
		const active = messages === messageTarget;
		messages.textContent = active ? text : '';
		messages.classList.toggle('message-success', active && type === 'success');
		messages.classList.toggle('message-error', active && type === 'error');
		messages.hidden = !active;
	}
}

/**
 * Builds the row for a hidden host.
 *
 * @param {string} hostname
 *
 * @returns {HTMLTableRowElement}
 */
const buildRow = (hostname) => {
	const row = document.getElementById('hostRow')
		.content
		.firstElementChild
		.cloneNode(true);
	const removeButton = row.querySelector('[data-action="removeHost"]');
	// const label = `Stop hiding ${hostname}`;
	const label = message("optionsPageHostsRemoveTitle", [hostname])

	row.dataset.hostname = hostname;
	row.querySelector('.hostname').textContent = hostname;
	removeButton.title = label;
	removeButton.setAttribute('aria-label', label);
	return row;
}

/**
 * Renders the stored hosts.
 *
 * @returns {Promise<void>}
 */
const renderHosts = async () => {
	const hosts = await getHosts();
	const snapshot = JSON.stringify(hosts);
	// Return if there are no changes.
	if (snapshot === renderedSnapshot) {
		return;
	}
	// Set the new snapshot
	renderedSnapshot = snapshot;
	document.getElementById('hosts')
		.replaceChildren(...hosts.map(buildRow));
	document.getElementById('hostsTable').hidden = hosts.length === 0;
	document.getElementById('hostsDescription')
		.textContent = message(hosts.length ? 'optionsPageHostsDescription' : 'optionsPageHostsEmptyState');
	document.getElementById('hostsCount').textContent = message('optionsPageHostsTotalText', [String(hosts.length)]);
}

/**
 * Handles the errors by displaying the error message to the user, and logging
 * the error in the console. Accepts Error objects or string values.
 *
 * @param {Error|string} error - Error object or string.
 */
const handleErrors = (error) => {
	if (error instanceof ProperBlockerError) {
		return message(error.key, error.substitutions);
	}
	// Log the error in the console.
	console.error(error);
	// Return the generic error message along with the error message.
	return message('errorGenericMessage', [String(error?.message ?? error)]);
}

/**
 * Validates and saves the submitted hostname.
 *
 * @param {HTMLFormElement} form - The form object.
 */
const handleAdd = async (form) => {
	const addSection = document.getElementById('addSection');
	try {
		const hostname = normaliseHost(form.elements.hostname.value);
		await addHost(hostname);
		await renderHosts();
		form.reset();
		displayMessage(addSection, message('optionsPageAddSiteSuccessMessage', [hostname]));
	} catch (error) {
		displayMessage(addSection, handleErrors(error), 'error');
	}
	form.elements.hostname.focus();
}

/**
 * Removes the host record for the given row and handles the focus afterwards
 * for better accessibility.
 *
 * @param {HTMLTableRowElement} row - An HTML table row element.
 */
const handleRemove = async (row) => {
	const hostsSection = document.getElementById('hostsSection');
	const { hostname } = row.dataset;
	const index = row.sectionRowIndex;

	// Remove the host, render hostnames and display a message.
	try {
		await removeHost(hostname);
		await renderHosts();
		displayMessage(hostsSection, message('optionsPageHostsRemoveMessage',  [hostname]));
	} catch (error) {
		displayMessage(hostsSection, handleErrors(error), 'error');
		return;
	}

	// Once the hostname's removed, focus to the row that took its place. If no
	// hostname is left, move the focus to the heading of the section.
	const {rows} = document.getElementById('hosts');
	const next = rows[Math.min(index, rows.length - 1)];
	const fallback = document.getElementById('hostsHeading');
	(next?.querySelector('button') ?? fallback).focus();
}

/**
 * Initialises options.
 */
const init = async () => {
	localisePage('optionsPageTitle');
	// Event listeners.
	// Form submit.
	document.getElementById('addForm')
		.addEventListener('submit', (event) => {
			event.preventDefault();
			handleAdd(event.target);
		});

	// Remove a saved host.
	document.getElementById('hosts')
		.addEventListener('click', (event) => {
			const button =event.target.closest('[data-action="removeHost"]');
			if (button) {
				handleRemove(button.closest('tr'));
			}
		});

	await renderHosts();
}

// Initialise and catch errors.
init().catch(error => {
	console.error(error);
});
