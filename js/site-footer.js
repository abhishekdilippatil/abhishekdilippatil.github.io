// Shared site footer. Keep licence links and copyright in one place.
(() => {
	"use strict";

	const footer = document.querySelector("[data-site-footer]");

	if (!footer) return;

	const repo = "https://github.com/abhishekdilippatil/abhishekdilippatil.github.io/blob/main";
	const link = (file, label) =>
		`<a href="${repo}/${file}" target="_blank" rel="noopener noreferrer">${label}</a>`;
	const isGerman = document.documentElement.lang.toLowerCase().startsWith("de");
	const credit = isGerman
		? "Mit KI-Unterstützung erstellt · Geprüft und gepflegt von Abhishek Patil"
		: "Built with AI assistance · Reviewed and maintained by Abhishek Patil";

	footer.innerHTML = `
		<p>© 2026 Abhishek Patil · Code licence: ${link("LICENSE", "Apache-2.0")} · Content licence: ${link("LICENSE-CONTENT.md", "CC BY 4.0")} · ${link("NOTICE", "Notice")} · ${link("COPYRIGHT.md", "Copyright")}</p>
		<p class="site-footer-credit">${credit}</p>`;
})();
