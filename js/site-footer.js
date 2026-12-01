// Shared site footer. Keep licence links and copyright in one place.
(() => {
	"use strict";

	const footer = document.querySelector("[data-site-footer]");

	if (!footer) return;

	const repo = "https://github.com/abhishekdilippatil/abhishekdilippatil.github.io/blob/main";
	const link = (file, label) =>
		`<a href="${repo}/${file}" target="_blank" rel="noopener noreferrer">${label}</a>`;

	footer.innerHTML = `<p>© 2026 Abhishek Patil · Code licence: ${link("LICENSE", "Apache-2.0")} · Content licence: ${link("LICENSE-CONTENT.md", "CC BY 4.0")} · ${link("NOTICE", "Notice")} · ${link("COPYRIGHT.md", "Copyright")}</p>`;
})();
