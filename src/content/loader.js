/**
 * Due to some limitations, such as Firefox not being able to run
 * `content_scripts` as modules, we need to initialise the main.js file through
 * this file, and list main.js and its imports as `web_accessible_resource` in
 * the manifest file. `main.js` is the main add-on script that handles the
 * hiding on the front-end.
 */
import(browser.runtime.getURL('src/content/main.js'))
	.catch((error) => {
		console.error(error);
	});
