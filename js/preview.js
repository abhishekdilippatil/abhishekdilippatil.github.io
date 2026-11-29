document.querySelectorAll(".project-card").forEach(card => {
    const img = card.querySelector(".project-preview");
    const video = card.querySelector(".project-video");

    if (!img) return;

    const staticImage = img.getAttribute("src");
    const animation = img.dataset.animation;

    const isVideo = animation && /\.mp4(?:$|\?)/i.test(animation);
    const isGif = animation && /\.gif(?:$|\?)/i.test(animation);

    let pressTimer;
    let longPressed = false;
    let touchPreview = false;
    let suppressClickUntil = 0;

    const styles = getComputedStyle(card);

    const jpgPosition =
        styles.getPropertyValue("--img-position").trim() || "center";

    const gifPosition =
        styles.getPropertyValue("--gif-position").trim() || "center";

    const mp4Position =
        styles.getPropertyValue("--mp4-position").trim() || "center";

    if (isGif) {
        const preload = new Image();
        preload.src = animation;
    }

    function stopAnimation() {
    if (video) {
        video.pause();
        video.currentTime = 0;
        video.style.display = "none";
    }

    img.style.display = "block";
    img.src = staticImage;
    img.style.objectPosition = jpgPosition;
    }

    function playAnimation() {
        if (isVideo && video) {
            img.style.display = "none";

            video.style.display = "block";
            video.style.objectPosition = mp4Position;

            video.src = animation;
            video.currentTime = 0;

            video.play().catch(stopAnimation);

        } else if (isGif) {
            img.style.display = "block";
            img.src = animation;
            img.style.objectPosition = gifPosition;
        }
    }

    // Desktop hover
    card.addEventListener("mouseenter", () => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            playAnimation();
        }
    });

    card.addEventListener("mouseleave", () => {
        if (!touchPreview) stopAnimation();
    });

    // Touch long press
    let startX = 0;
    let startY = 0;

    card.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse") return;

        startX = event.clientX;
        startY = event.clientY;
        longPressed = false;

        clearTimeout(pressTimer);

        pressTimer = setTimeout(() => {
            longPressed = true;
            touchPreview = true;
            playAnimation();
        }, 400);
    });

    card.addEventListener("pointermove", event => {
        if (event.pointerType === "mouse") return;

        if (Math.hypot(
            event.clientX - startX,
            event.clientY - startY
        ) > 12) {
            clearTimeout(pressTimer);
        }
    });

    card.addEventListener("pointerup", () => {
        clearTimeout(pressTimer);

        if (longPressed) {
            suppressClickUntil = Date.now() + 800;
        }
    });

    card.addEventListener("pointercancel", () => {
        clearTimeout(pressTimer);
    });

    // Prevent navigation after long press
    card.addEventListener("click", event => {
        if (longPressed || Date.now() < suppressClickUntil) {
            event.preventDefault();
            event.stopPropagation();

            longPressed = false;
            suppressClickUntil = 0;
        }
    }, true);

    // Stop preview when scrolling
    window.addEventListener("scroll", () => {
        if (touchPreview) {
            touchPreview = false;
            stopAnimation();
        }
    }, { passive: true });

    // Stop preview when card leaves viewport
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && touchPreview) {
                touchPreview = false;
                stopAnimation();
            }
        });
    });

    observer.observe(card);
});