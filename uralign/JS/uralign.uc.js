(() => {
	"use strict";

	function init() {
		const input = document.getElementById("urlbar-input");
		const urlbar = document.getElementById("urlbar");

		if (!input || !urlbar) return;

		const canvas = document.createElement("canvas");
		const context = canvas.getContext("2d");

		if (!context) return;

		let animationFrame;

		function updateAlignment() {
			cancelAnimationFrame(animationFrame);

			animationFrame = requestAnimationFrame(() => {
				const style = getComputedStyle(input);

				// measure URL text
				context.font = style.font;

				const text = input.value || input.placeholder || "";
				const textWidth = context.measureText(text).width;

				const paddingLeft = parseFloat(style.paddingLeft) || 0;
				const paddingRight = parseFloat(style.paddingRight) || 0;

				const availableWidth =
					input.clientWidth - paddingLeft - paddingRight;

				// calc indent to center text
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

		// URL input changes
		input.addEventListener("input", updateAlignment);
		input.addEventListener("change", updateAlignment);

		// focus changes
		input.addEventListener("focus", updateAlignment);
		input.addEventListener("blur", updateAlignment);

		// window resizes
		window.addEventListener("resize", updateAlignment);

		// tab switches
		const tabContainer = gBrowser?.tabContainer;

		tabContainer?.addEventListener(
			"TabSelect",
			updateAlignment
		);


		const progressListener = {
			onLocationChange() {
				updateAlignment();
			}
		};

		gBrowser?.addTabsProgressListener(progressListener);

		// input dim changes
		const resizeObserver = new ResizeObserver(updateAlignment);
		resizeObserver.observe(input);

		// placeholder / value attr changes
		const mutationObserver = new MutationObserver(updateAlignment);

		mutationObserver.observe(input, {
			attributes: true,
			attributeFilter: ["value", "placeholder"]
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

			gBrowser?.removeTabsProgressListener(progressListener);
		}, { once: true });
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init, {
			once: true
		});
	} else {
		init();
	}
})();
