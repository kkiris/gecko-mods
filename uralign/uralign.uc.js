(() => {
    "use strict";

    function init() {
        const input = document.getElementById("urlbar-input");
        const urlbar = document.getElementById("urlbar");

        if (!input || !urlbar) {
            console.warn("[URaLign] URL bar elements not found.");
            return;
        }

        const browser =
            typeof gBrowser !== "undefined" ? gBrowser : null;

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
            console.error("[URaLign] Canvas context unavailable.");
            return;
        }

        let animationFrame;
        let transitionResetTimer;

        function updateAlignment(instant = false) {
            cancelAnimationFrame(animationFrame);

            if (instant) {
                clearTimeout(transitionResetTimer);
                input.classList.add("no-transition");
            }

            animationFrame = requestAnimationFrame(() => {
                const style = getComputedStyle(input);

                context.font = style.font;

                const text = input.value || input.placeholder || "";
                const textWidth = context.measureText(text).width;

                const paddingLeft = parseFloat(style.paddingLeft) || 0;
                const paddingRight = parseFloat(style.paddingRight) || 0;

                const availableWidth =
                    input.clientWidth - paddingLeft - paddingRight;

                const indent = Math.max(
                    0,
                    (availableWidth - textWidth) / 2
                );

                input.style.setProperty(
                    "--uralign-center-indent",
                    `${indent}px`
                );

                if (instant) {
                    input.getBoundingClientRect();

                    transitionResetTimer = setTimeout(() => {
                        input.classList.remove("no-transition");
                    }, 100);
                }
            });
        }

        // input changes
        input.addEventListener("input", updateAlignment);
        input.addEventListener("change", updateAlignment);

        // focus changes
        input.addEventListener("focus", updateAlignment);
        input.addEventListener("blur", updateAlignment);

        // window resizes
        const onResize = () => updateAlignment(true);

        window.addEventListener("resize", onResize);

        // tab switches
        const tabContainer = browser?.tabContainer;

        const onTabSelect = () => updateAlignment(true);

        tabContainer?.addEventListener(
            "TabSelect",
            onTabSelect
        );

        // nav changes
        const progressListener = {
            onLocationChange() {
                updateAlignment(true);
            }
        };

        browser?.addTabsProgressListener(progressListener);

        // URL bar resizes
        const resizeObserver = new ResizeObserver(() => {
            updateAlignment(true);
        });

        resizeObserver.observe(input);

        // placeholder changes
        const mutationObserver = new MutationObserver(() => {
            updateAlignment(true);
        });

        mutationObserver.observe(input, {
            attributes: true,
            attributeFilter: ["placeholder"]
        });


        updateAlignment(true);

        window.addEventListener("unload", () => {
            cancelAnimationFrame(animationFrame);
            clearTimeout(transitionResetTimer);

            input.classList.remove("no-transition");

            resizeObserver.disconnect();
            mutationObserver.disconnect();

            window.removeEventListener("resize", onResize);

            tabContainer?.removeEventListener(
                "TabSelect",
                onTabSelect
            );

            browser?.removeTabsProgressListener(progressListener);
        }, { once: true });

        console.log("[URaLign] Initialization success!");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {
            once: true
        });
    } else {
        init();
    }
})();
