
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

        function updateAlignment() {
            cancelAnimationFrame(animationFrame);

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
            });
        }

        // input changes
        input.addEventListener("input", updateAlignment);
        input.addEventListener("change", updateAlignment);

        // focus changes
        input.addEventListener("focus", updateAlignment);
        input.addEventListener("blur", updateAlignment);

        // window resizes
        window.addEventListener("resize", updateAlignment);

        // tab switches
        const tabContainer = browser?.tabContainer;

        tabContainer?.addEventListener(
            "TabSelect",
            updateAlignment
        );

        // nav changes
        const progressListener = {
            onLocationChange() {
                updateAlignment();
            }
        };

        browser?.addTabsProgressListener(progressListener);

        // URL bar resizes
        const resizeObserver = new ResizeObserver(updateAlignment);
        resizeObserver.observe(input);

        // placeholder changes
        const mutationObserver = new MutationObserver(updateAlignment);

        mutationObserver.observe(input, {
            attributes: true,
            attributeFilter: ["placeholder"]
        });


        updateAlignment();

        window.addEventListener("unload", () => {
            cancelAnimationFrame(animationFrame);

            resizeObserver.disconnect();
            mutationObserver.disconnect();

            window.removeEventListener("resize", updateAlignment);

            tabContainer?.removeEventListener(
                "TabSelect",
                updateAlignment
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
