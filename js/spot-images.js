(() => {
	"use strict";

	document.addEventListener("DOMContentLoaded", () => {
		const images = Array.from(
			document.querySelectorAll(
				".architecture-diagram img, .implementation-gallery img, .dashboard-figure img",
			),
		);

		if (!images.length || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) {
			return;
		}

		const isGerman = document.documentElement.lang === "de";
		const labels = {
			enlarge: isGerman ? "Abbildung vergrößern: " : "Enlarge image: ",
			dialog: isGerman ? "Vergrößerte Abbildung" : "Enlarged diagram",
			close: isGerman ? "Schließen" : "Close",
			zoomIn: isGerman ? "Vergrößern" : "Zoom in",
			zoomOut: isGerman ? "Verkleinern" : "Zoom out",
			reset: isGerman ? "Zoom zurücksetzen" : "Reset zoom",
		};

		const icon = (paths) =>
			`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;

		const dialog = document.createElement("dialog");
		dialog.className = "image-lightbox";
		dialog.setAttribute("aria-label", labels.dialog);
		dialog.innerHTML = `
			<div class="lightbox-toolbar">
				<button type="button" class="lightbox-button" data-lightbox-action="out" aria-label="${labels.zoomOut}">${icon('<path d="M5 12h14"/>')}</button>
				<span class="lightbox-zoom-level" aria-live="polite">100%</span>
				<button type="button" class="lightbox-button" data-lightbox-action="in" aria-label="${labels.zoomIn}">${icon('<path d="M12 5v14M5 12h14"/>')}</button>
				<button type="button" class="lightbox-button" data-lightbox-action="reset" aria-label="${labels.reset}">${icon('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>')}</button>
				<button type="button" class="lightbox-button lightbox-close" data-lightbox-action="close" aria-label="${labels.close}">${icon('<path d="M18 6 6 18M6 6l12 12"/>')}</button>
			</div>
			<div class="lightbox-stage">
				<img class="lightbox-image" alt="" draggable="false">
			</div>`;
		document.body.appendChild(dialog);

		const stage = dialog.querySelector(".lightbox-stage");
		const enlargedImage = dialog.querySelector(".lightbox-image");
		const zoomLabel = dialog.querySelector(".lightbox-zoom-level");
		const closeButton = dialog.querySelector(".lightbox-close");

		const MIN_ZOOM = 1;
		const MAX_ZOOM = 8;
		const ZOOM_STEP = 1.25;
		const PAN_STEP = 48;
		const pointers = new Map();

		let zoom = MIN_ZOOM;
		let panX = 0;
		let panY = 0;
		let dragStart = null;
		let pinchStartDistance = 0;
		let pinchStartZoom = MIN_ZOOM;

		const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

		const contentSize = () => {
			const stageWidth = stage.clientWidth;
			const stageHeight = stage.clientHeight;

			if (!enlargedImage.naturalWidth || !enlargedImage.naturalHeight) {
				return { width: stageWidth, height: stageHeight };
			}

			const imageRatio = enlargedImage.naturalWidth / enlargedImage.naturalHeight;
			const stageRatio = stageWidth / stageHeight;

			if (imageRatio > stageRatio) {
				return { width: stageWidth, height: stageWidth / imageRatio };
			}

			return { width: stageHeight * imageRatio, height: stageHeight };
		};

		const clampPan = () => {
			const content = contentSize();
			const maxX = Math.max(0, (zoom * content.width - stage.clientWidth) / 2);
			const maxY = Math.max(0, (zoom * content.height - stage.clientHeight) / 2);
			panX = clamp(panX, -maxX, maxX);
			panY = clamp(panY, -maxY, maxY);
		};

		const applyTransform = () => {
			enlargedImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
			zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
			dialog.classList.toggle("is-zoomed", zoom > MIN_ZOOM);
		};

		const setZoom = (nextZoom) => {
			zoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);

			if (zoom === MIN_ZOOM) {
				panX = 0;
				panY = 0;
			} else {
				clampPan();
			}

			applyTransform();
		};

		const resetView = () => {
			zoom = MIN_ZOOM;
			panX = 0;
			panY = 0;
			dragStart = null;
			pinchStartDistance = 0;
			pointers.clear();
			dialog.classList.remove("is-dragging");
			applyTransform();
		};

		const openLightbox = (image) => {
			enlargedImage.src = image.currentSrc || image.src;
			enlargedImage.alt = image.alt;
			resetView();
			dialog.showModal();
			closeButton.focus();
		};

		images.forEach((image) => {
			image.classList.add("zoomable");
			image.setAttribute("tabindex", "0");
			image.setAttribute("role", "button");
			image.setAttribute("aria-label", `${labels.enlarge}${image.alt}`);

			image.addEventListener("click", () => openLightbox(image));
			image.addEventListener("keydown", (event) => {
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					openLightbox(image);
				}
			});
		});

		const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
		const pointerPoint = (event) => ({ x: event.clientX, y: event.clientY });

		dialog.addEventListener("click", (event) => {
			const button = event.target.closest("[data-lightbox-action]");

			if (button) {
				const action = button.dataset.lightboxAction;

				if (action === "in") {
					setZoom(zoom * ZOOM_STEP);
				} else if (action === "out") {
					setZoom(zoom / ZOOM_STEP);
				} else if (action === "reset") {
					resetView();
				} else if (action === "close") {
					dialog.close();
				}
				return;
			}

			if (event.target === dialog) {
				dialog.close();
			}
		});

		dialog.addEventListener("keydown", (event) => {
			if (event.key === "+" || event.key === "=") {
				event.preventDefault();
				setZoom(zoom * ZOOM_STEP);
			} else if (event.key === "-") {
				event.preventDefault();
				setZoom(zoom / ZOOM_STEP);
			} else if (event.key === "0") {
				event.preventDefault();
				resetView();
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				panX -= PAN_STEP;
				clampPan();
				applyTransform();
			} else if (event.key === "ArrowRight") {
				event.preventDefault();
				panX += PAN_STEP;
				clampPan();
				applyTransform();
			} else if (event.key === "ArrowUp") {
				event.preventDefault();
				panY -= PAN_STEP;
				clampPan();
				applyTransform();
			} else if (event.key === "ArrowDown") {
				event.preventDefault();
				panY += PAN_STEP;
				clampPan();
				applyTransform();
			}
		});

		stage.addEventListener(
			"wheel",
			(event) => {
				event.preventDefault();
				setZoom(zoom * (event.deltaY < 0 ? 1.15 : 1 / 1.15));
			},
			{ passive: false },
		);

		stage.addEventListener("dblclick", (event) => {
			event.preventDefault();
			setZoom(zoom > MIN_ZOOM ? MIN_ZOOM : 2.5);
		});

		stage.addEventListener("pointerdown", (event) => {
			if (event.pointerType === "mouse" && event.button !== 0) {
				return;
			}

			pointers.set(event.pointerId, pointerPoint(event));
			stage.setPointerCapture(event.pointerId);

			if (pointers.size === 1) {
				dragStart = {
					x: event.clientX,
					y: event.clientY,
					panX,
					panY,
				};
				dialog.classList.add("is-dragging");
			} else if (pointers.size === 2) {
				dragStart = null;
				const [first, second] = Array.from(pointers.values());
				pinchStartDistance = distanceBetween(first, second);
				pinchStartZoom = zoom;
			}
		});

		stage.addEventListener("pointermove", (event) => {
			if (!pointers.has(event.pointerId)) {
				return;
			}

			pointers.set(event.pointerId, pointerPoint(event));

			if (pointers.size === 2) {
				const [first, second] = Array.from(pointers.values());
				const distance = distanceBetween(first, second);

				if (pinchStartDistance > 0) {
					setZoom(pinchStartZoom * (distance / pinchStartDistance));
				}
			} else if (dragStart && zoom > MIN_ZOOM) {
				panX = dragStart.panX + event.clientX - dragStart.x;
				panY = dragStart.panY + event.clientY - dragStart.y;
				clampPan();
				applyTransform();
			}
		});

		const endPointer = (event) => {
			pointers.delete(event.pointerId);

			if (pointers.size < 2) {
				pinchStartDistance = 0;
			}

			if (pointers.size === 1) {
				const [remaining] = Array.from(pointers.values());
				dragStart = {
					x: remaining.x,
					y: remaining.y,
					panX,
					panY,
				};
			} else if (pointers.size === 0) {
				dragStart = null;
				dialog.classList.remove("is-dragging");
			}

			if (stage.hasPointerCapture(event.pointerId)) {
				stage.releasePointerCapture(event.pointerId);
			}
		};

		stage.addEventListener("pointerup", endPointer);
		stage.addEventListener("pointercancel", endPointer);

		window.addEventListener("resize", () => {
			if (!dialog.open) {
				return;
			}

			clampPan();
			applyTransform();
		});

		dialog.addEventListener("close", () => {
			resetView();
			enlargedImage.removeAttribute("src");
		});
	});
})();
