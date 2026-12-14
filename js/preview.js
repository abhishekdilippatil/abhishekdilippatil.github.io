// Shared preview state: only one project card animates at a time.
let activeCard = null;
let activeStop = null;

const projectCards = document.querySelectorAll(".project-card");

projectCards.forEach((card) => {
	const img = card.querySelector(".project-preview");
	const video = card.querySelector(".project-video");

	if (!img) return;

	const staticImage = img.getAttribute("src");
	const animation = img.dataset.animation;
	const isVideo = animation && /\.mp4(?:$|\?)/i.test(animation);
	const isGif = animation && /\.gif(?:$|\?)/i.test(animation);
	const imagePosition =
		getComputedStyle(card).getPropertyValue("--img-position").trim() || "center";

	// Apply the still image's framing immediately, before any hover preview.
	img.style.objectPosition = imagePosition;

	let isActive = false;
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

	// Animated previews are loaded only on user intent, never on page load.
	function prefersStaticPreview() {
		return reduceMotion.matches;
	}

	// Restore the static image and stop any active media.
	function stopAnimation() {
		isActive = false;

		if (video) {
			video.pause();
			video.currentTime = 0;
			video.style.display = "none";
		}

		img.style.display = "block";
		img.src = staticImage;
		img.style.objectPosition = imagePosition;

		if (activeCard === card) {
			activeCard = null;
			activeStop = null;
		}
	}

	// Start the GIF or MP4 preview.
	function playAnimation() {
		if (prefersStaticPreview()) return;

		if (activeStop && activeCard !== card) {
			activeStop();
		}

		activeCard = card;
		activeStop = stopAnimation;
		isActive = true;

		if (isVideo && video) {
			// Keep the still image visible while the video loads.
			img.style.display = "block";
			img.src = staticImage;
			img.style.objectPosition = imagePosition;

			video.style.display = "block";

			if (video.getAttribute("src") !== animation) {
				video.src = animation;
				video.load();
			}

			video.currentTime = 0;

			video.play().catch((error) => {
				// Pausing during load aborts play(); that is not a real failure.
				if (error.name === "AbortError") return;

				console.error("Video playback failed:", error);
				stopAnimation();
			});
		} else if (isGif) {
			img.style.display = "block";
			img.src = animation;
			// GIFs keep the default centre framing.
			img.style.objectPosition = "";
		}
	}

	if (video) {
		video.addEventListener("playing", () => {
			if (isActive) {
				img.style.display = "none";
				video.style.display = "block";
			}
		});
	}

	// Desktop hover
	card.addEventListener("mouseenter", () => {
		if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
			playAnimation();
		}
	});

	card.addEventListener("mouseleave", () => {
		if (activeCard === card) {
			stopAnimation();
		}
	});

	// Touch interaction: start preview immediately
	card.addEventListener("pointerdown", (event) => {
		if (event.pointerType === "mouse") return;

		playAnimation();
	});

	// Stop preview when the card leaves the viewport.
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting && activeCard === card) {
					stopAnimation();
				}
			});
		},
		{ threshold: 0 },
	);

	observer.observe(card);
});
