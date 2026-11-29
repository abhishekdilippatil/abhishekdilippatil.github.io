// Track the currently active project card
let activeCard = null;

const projectCards = document.querySelectorAll(".project-card");

projectCards.forEach(card => {
    const img = card.querySelector(".project-preview");
    const video = card.querySelector(".project-video");

    if (!img) return;

    const staticImage = img.getAttribute("src");
    const animation = img.dataset.animation;

    const isVideo = animation && /\.mp4(?:$|\?)/i.test(animation);
    const isGif = animation && /\.gif(?:$|\?)/i.test(animation);

    const styles = getComputedStyle(card);

    const jpgPosition =
        styles.getPropertyValue("--img-position").trim() || "center";

    const gifPosition =
        styles.getPropertyValue("--gif-position").trim() || "center";

    const mp4Position =
        styles.getPropertyValue("--mp4-position").trim() || "center";

    let isActive = false;

    // Preload GIF previews
    if (isGif) {
        const preload = new Image();
        preload.src = animation;
    }

    // Restore the static JPG/image
    function stopAnimation() {
        isActive = false;

        if (video) {
            video.pause();
            video.currentTime = 0;
            video.style.display = "none";
        }

        img.style.display = "block";
        img.src = staticImage;
        img.style.objectPosition = jpgPosition;

        if (activeCard === card) {
            activeCard = null;
        }
    }

    // Start the GIF or MP4 preview
    function playAnimation() {

        if (activeCard && activeCard !== card) {
            activeCard.stopPreview();
        }

        activeCard = card;
        isActive = true;

        if (isVideo && video) {

            // Keep JPG visible while video loads
            img.style.display = "block";
            img.src = staticImage;
            img.style.objectPosition = jpgPosition;

            video.style.display = "block";
            video.style.objectPosition = mp4Position;

            if (!video.src || !video.src.endsWith(animation)) {
                video.src = animation;
                video.load();
            }

            video.currentTime = 0;

            video.play().catch(error => {
                console.error("Video playback failed:", error);
                stopAnimation();
            });

        } else if (isGif) {

            img.style.display = "block";
            img.src = animation;
            img.style.objectPosition = gifPosition;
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

    // Expose stop function for other cards
    card.stopPreview = stopAnimation;

    // Desktop hover
    card.addEventListener("mouseenter", event => {

        if (
            event.pointerType === "mouse" ||
            window.matchMedia("(hover: hover) and (pointer: fine)").matches
        ) {
            playAnimation();
        }
    });

    card.addEventListener("mouseleave", () => {

        if (activeCard === card) {
            stopAnimation();
        }
    });

    // Touch interaction: start preview immediately
    card.addEventListener("pointerdown", event => {

        if (event.pointerType === "mouse") return;

        playAnimation();
    });

    // Stop preview when the card leaves the viewport
    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (
                !entry.isIntersecting &&
                activeCard === card
            ) {
                stopAnimation();
            }
        });

    }, {
        threshold: 0
    });

    observer.observe(card);
});