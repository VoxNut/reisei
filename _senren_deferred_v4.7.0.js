/* _senren_deferred_v4.7.0.js */
(function () {
  // Adds hover effects to Jitendex dictionary content
  function jitendexHover(root = document) {
    const sentencePairs = root.querySelectorAll(
      '[data-sc-content="example-sentence-a"]',
    );
    const xrefPairs = root.querySelectorAll('[data-sc-content="xref"]');
    const antonymPairs = root.querySelectorAll(
      '[data-sc-content="antonym"]',
    );
    const notePairs = root.querySelectorAll(
      '[data-sc-content="sense-note"]',
    );
    const explanationPairs = root.querySelectorAll(
      '[data-sc-content="info-gloss"]',
    );
    const langPairs = root.querySelectorAll(
      '[data-sc-content="lang-source"]',
    );

    const handleHover = (parentElement, elementB) => {
      if (
        parentElement &&
        elementB &&
        !parentElement.dataset.hasHoverListener
      ) {
        parentElement.classList.add("tappable");
        parentElement.style.opacity = "0.5";
        elementB.style.maxHeight = "0";
        elementB.style.overflow = "hidden";
        elementB.style.display = "block";
        elementB.dataset.senrenExpandable = "true";

        const showContent = () => {
          requestAnimationFrame(() => {
            parentElement.style.opacity = "1";
            elementB.style.maxHeight = elementB.scrollHeight + "px";
            elementB.style.opacity = "1";
          });
        };

        const hideContent = () => {
          requestAnimationFrame(() => {
            parentElement.style.opacity = "0.5";
            elementB.style.maxHeight = "0";
            elementB.style.opacity = "0";
          });
        };

        elementB.addEventListener("mouseover", showContent);
        parentElement.addEventListener("mouseover", showContent);

        elementB.addEventListener("mouseout", hideContent);
        parentElement.addEventListener("mouseout", hideContent);

        parentElement.dataset.hasHoverListener = "true";
      }
    };

    sentencePairs.forEach((sentenceA) => {
      const sentenceB = sentenceA.nextElementSibling;
      if (sentenceA && sentenceB && !sentenceA.dataset.hasClickListener) {
        sentenceA.classList.add("tappable");
        sentenceA.style.opacity = "0.5";
        sentenceA.style.cursor = "pointer";
        sentenceB.style.maxHeight = "0";
        sentenceB.style.overflow = "hidden";
        sentenceB.style.display = "block";
        sentenceB.style.opacity = "0";
        sentenceB.dataset.senrenExpandable = "true";

        let isSentenceBVisible = false;

        sentenceA.addEventListener("click", (event) => {
          event.stopPropagation();
          isSentenceBVisible = !isSentenceBVisible;

          const sentenceContainer = sentenceA.closest(
            '[data-sc-content="example-sentence"]',
          );

          requestAnimationFrame(() => {
            if (isSentenceBVisible) {
              sentenceA.style.opacity = "1";
              sentenceB.style.maxHeight = sentenceB.scrollHeight + "px";
              sentenceB.style.opacity = "1";

              if (sentenceContainer) {
                sentenceContainer.classList.add("sentence-active");
              }
            } else {
              if (!sentenceA.matches(":hover")) {
                sentenceA.style.opacity = "0.5";
              }
              sentenceB.style.maxHeight = "0";
              sentenceB.style.opacity = "0";

              if (sentenceContainer) {
                sentenceContainer.classList.remove("sentence-active");
              }
            }
          });
        });

        sentenceA.addEventListener("mouseenter", () => {
          sentenceA.style.opacity = "1";
        });

        sentenceA.addEventListener("mouseleave", () => {
          if (!isSentenceBVisible) {
            sentenceA.style.opacity = "0.5";
          }
        });

        sentenceA.dataset.hasClickListener = "true";
      }
    });

    xrefPairs.forEach((xref) => {
      const xrefGlossary = xref.querySelector(
        '[data-sc-content="xref-glossary"]',
      );
      handleHover(xref, xrefGlossary);
    });

    antonymPairs.forEach((antonym) => {
      const antonymGlossary = antonym.querySelector(
        '[data-sc-content="antonym-glossary"]',
      );
      handleHover(antonym, antonymGlossary);
    });

    notePairs.forEach((note) => {
      const noteGlossary = note.querySelector("div:last-child");
      handleHover(note, noteGlossary);
    });

    explanationPairs.forEach((explanation) => {
      const infoGloss = explanation.querySelector("div:last-child");
      handleHover(explanation, infoGloss);
    });

    langPairs.forEach((lang) => {
      const langSource = lang.querySelector("div:last-child");
      handleHover(lang, langSource);
    });
  }

  // Allows cycling through images
  function enableImageSwitching() {
    let currentImageIndex = 0;

    function switchImage(direction, event) {
      if (event) event.preventDefault();
      if (event) event.stopPropagation();

      const images = document.querySelectorAll(".picture-container img:not(.senren-filtered-image)");
      if (images.length === 0) return;

      const visibleIndex = Array.from(images).findIndex((img) => {
        return window.getComputedStyle(img).display !== "none";
      });

      if (visibleIndex !== -1) currentImageIndex = visibleIndex;

      images.forEach((img) =>
        img.style.setProperty("display", "none", "important"),
      );

      currentImageIndex += direction;

      if (currentImageIndex >= images.length) {
        currentImageIndex = 0;
      } else if (currentImageIndex < 0) {
        currentImageIndex = images.length - 1;
      }

      images[currentImageIndex].style.setProperty(
        "display",
        "block",
        "important",
      );
    }

    const arrows = document.querySelectorAll(".nav-arrow");
    const images = document.querySelectorAll(".picture-container img:not(.senren-filtered-image)");

    if (images.length <= 1) {
      arrows.forEach((arrow) => arrow.classList.add("hidden"));
    } else {
      arrows.forEach((arrow) => arrow.classList.remove("hidden"));
    }

    arrows.forEach((arrow) => {
      if (!arrow.dataset.hasClickListener) {
        arrow.addEventListener("click", (event) => {
          const direction = arrow.classList.contains("left") ? -1 : 1;
          switchImage(direction, event);
        });
        arrow.dataset.hasClickListener = "true";
      }
    });
  }

  // Creates lightbox for image viewing
  function enableLightbox() {
    let images = Array.from(document.querySelectorAll(".picture-container img:not(.senren-filtered-image)"));

    let currentIndex = 0;
    let scale = 1,
      translateX = 0,
      translateY = 0;
    let isPanning = false,
      startX = 0,
      startY = 0;
    let isGridView = false;

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const leftButton = document.querySelector(".lightbox-nav.left");
    const rightButton = document.querySelector(".lightbox-nav.right");
    const showAll = document.getElementById("show-all");

    if (!lightbox || !lightboxImg || !leftButton || !rightButton || !showAll)
      return;
    if (lightbox._senrenRefresh) {
      lightbox._senrenRefresh();
      return;
    }
    window.senrenLightboxEvents?.abort();
    const events = new AbortController();
    window.senrenLightboxEvents = events;
    window.senrenCardController?.signal.addEventListener("abort", () => events.abort(), {once:true});
    const documentEvents = {signal:events.signal};

    if (images.length <= 1) {
      leftButton.classList.add("hidden");
      rightButton.classList.add("hidden");
      showAll.style.display = "none";
    } else {
      leftButton.classList.remove("hidden");
      rightButton.classList.remove("hidden");
      showAll.style.display = "block";
    }

    function showGridView() {
      isGridView = true;
      const gridContainer = document.createElement("div");
      gridContainer.className = "lightbox-grid";

      images.forEach((img, index) => {
        const gridImg = document.createElement("img");
        gridImg.src = img.src;
        gridImg.alt = `Image ${index + 1}`;
        gridImg.classList.add("tappable");
        gridImg.addEventListener("click", () => {
          showImage(index);
          hideGridView();
        });
        gridContainer.appendChild(gridImg);
      });

      const imgCount = images.length;
      if (imgCount <= 4) {
        gridContainer.style.gridTemplateColumns = `repeat(${imgCount}, 1fr)`;
      } else if (imgCount <= 9) {
        gridContainer.style.gridTemplateColumns = "repeat(3, 1fr)";
      } else {
        gridContainer.style.gridTemplateColumns = "repeat(4, 1fr)";
      }

      lightbox.appendChild(gridContainer);
      lightboxImg.style.display = "none";
      leftButton.style.display = "none";
      rightButton.style.display = "none";
      showAll.textContent = "Back";
    }

    function hideGridView() {
      isGridView = false;
      const grid = document.querySelector(".lightbox-grid");
      if (grid) {
        grid.remove();
      }
      lightboxImg.style.display = "block";
      leftButton.style.display = "";
      rightButton.style.display = "";
      showAll.textContent = "Show All";
    }

    const showImage = (index) => {
      if (!images[index]) return;
      if (isGridView) hideGridView();
      currentIndex = index;
      lightboxImg.src = images[index].src;
      resetTransform();
      if (images.length > 1) showAll.style.display = "block";
      lightbox.classList.add("active");
    };

    const resetTransform = () => {
      scale = 1;
      translateX = 0;
      translateY = 0;
      updateTransform();
    };

    const updateTransform = () => {
      lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    };

    function bindImages() {
      images.forEach((img) => {
      if (!img.dataset.hasLightboxListener) {
        const container = img.closest(".picture-container");
        const isNSFW =
          container && container.className.toLowerCase().includes("nsfw");

        if (isNSFW) {
          img.addEventListener("click", (e) => {
            if (img.classList.contains("clicked")) {
              showImage(images.indexOf(img));
            } else {
              img.classList.add("clicked");
            }
          });
        } else {
          img.addEventListener("click", () => showImage(images.indexOf(img)));
        }
        img.dataset.hasLightboxListener = "true";
      }
      });
    }
    lightbox._senrenRefresh = () => {
      images = Array.from(document.querySelectorAll(".picture-container img:not(.senren-filtered-image)"));
      bindImages();
      leftButton.classList.toggle("hidden", images.length <= 1);
      rightButton.classList.toggle("hidden", images.length <= 1);
      showAll.style.display = images.length <= 1 ? "none" : "";
    };
    bindImages();

    if (!showAll.dataset.hasClickListener) {
      showAll.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isGridView) {
          hideGridView();
        } else {
          showGridView();
        }
      });
      showAll.dataset.hasClickListener = "true";
    }

    if (!lightbox.dataset.hasShortcutsListener) {
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (isGridView) {
            hideGridView();
          } else {
            lightbox.classList.remove("active");
          }
        }

        if (lightbox.classList.contains("active") && !isGridView) {
          if (e.key === "j") {
            showImage(
              (currentIndex =
                currentIndex > 0 ? currentIndex - 1 : images.length - 1),
            );
          }
          if (e.key === "k") {
            showImage(
              (currentIndex =
                currentIndex < images.length - 1 ? currentIndex + 1 : 0),
            );
          }
        }
      }, documentEvents);
      lightbox.dataset.hasShortcutsListener = "true";
    }

    if (!lightboxImg.dataset.hasWheelListener) {
      lightboxImg.addEventListener("wheel", (e) => {
        e.preventDefault();
        const prevScale = scale;
        scale = Math.min(Math.max(1, scale + e.deltaY * -0.001), 3);

        if (scale === 1) {
          resetTransform();
          if (images.length > 1) showAll.style.display = "block";
        } else {
          const rect = lightboxImg.getBoundingClientRect();
          const offsetX = (e.clientX - rect.left) / rect.width;
          const offsetY = (e.clientY - rect.top) / rect.height;
          translateX -= (offsetX - 0.5) * (scale - prevScale) * rect.width;
          translateY -= (offsetY - 0.5) * (scale - prevScale) * rect.height;
          updateTransform();
          showAll.style.display = "none";
        }
      });
      lightboxImg.dataset.hasWheelListener = "true";
    }

    if (!lightboxImg.dataset.hasMousedownListener) {
      lightboxImg.addEventListener("mousedown", (e) => {
        if (scale === 1) return;
        e.preventDefault();
        isPanning = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        lightboxImg.style.cursor = "grabbing";
      });
      lightboxImg.dataset.hasMousedownListener = "true";
    }

    let initialDistance = null;

    if (!lightboxImg.dataset.hasTouchListeners) {
      lightboxImg.addEventListener("touchstart", (e) => {
        if (e.touches.length === 2) {
          initialDistance = Math.hypot(
            e.touches[0].pageX - e.touches[1].pageX,
            e.touches[0].pageY - e.touches[1].pageY,
          );
          isPanning = false;
        } else if (e.touches.length === 1 && scale > 1) {
          isPanning = true;
          startX = e.touches[0].pageX - translateX;
          startY = e.touches[0].pageY - translateY;
          initialDistance = null;
        } else {
          isPanning = false;
          initialDistance = null;
        }
      });

      lightboxImg.addEventListener("touchmove", (e) => {
        if (e.touches.length === 2 && initialDistance !== null) {
          e.preventDefault();
          const newDistance = Math.hypot(
            e.touches[0].pageX - e.touches[1].pageX,
            e.touches[0].pageY - e.touches[1].pageY,
          );
          const newScale = scale * (newDistance / initialDistance);
          const prevScale = scale;

          scale = Math.min(Math.max(1, newScale), 3);

          if (scale > 1) {
            const rect = lightboxImg.getBoundingClientRect();
            const touchCenterX = (e.touches[0].pageX + e.touches[1].pageX) / 2;
            const touchCenterY = (e.touches[0].pageY + e.touches[1].pageY) / 2;

            const offsetX = (touchCenterX - rect.left) / rect.width;
            const offsetY = (touchCenterY - rect.top) / rect.height;

            translateX -= (offsetX - 0.5) * (scale - prevScale) * rect.width;
            translateY -= (offsetY - 0.5) * (scale - prevScale) * rect.height;

            updateTransform();
            showAll.style.display = "none";
          } else {
            resetTransform();
            if (images.length > 1) showAll.style.display = "block";
          }
          initialDistance = newDistance;
        } else if (e.touches.length === 1 && isPanning) {
          e.preventDefault();
          translateX = e.touches[0].pageX - startX;
          translateY = e.touches[0].pageY - startY;
          updateTransform();
        }
      });

      lightboxImg.addEventListener("touchend", (e) => {
        if (e.touches.length < 2) {
          initialDistance = null;
        }
        if (e.touches.length < 1) {
          isPanning = false;
        }
      });
      lightboxImg.dataset.hasTouchListeners = "true";
    }

    const moveImage = (e) => {
      if (!isPanning) return;
      translateX = e.clientX - startX;
      translateY = e.clientY - startY;
      updateTransform();
    };

    if (!lightbox.dataset.hasMouseMoveListeners) {
      document.addEventListener("mousemove", (e) => {
        if (isPanning) requestAnimationFrame(() => moveImage(e));
      }, documentEvents);

      document.addEventListener("mouseup", () => {
        isPanning = false;
        lightboxImg.style.cursor = "grab";
      }, documentEvents);
      lightbox.dataset.hasMouseMoveListeners = "true";
    }

    if (!lightbox.dataset.hasClickListeners) {
      lightbox.addEventListener("click", (e) => {
        if (
          e.target === lightbox ||
          (isGridView &&
            !e.target.closest(".lightbox-grid img") &&
            e.target !== showAll)
        ) {
          if (isGridView) {
            lightbox.classList.remove("active");
          } else {
            lightbox.classList.remove("active");
          }
        }
      });

      lightbox.addEventListener("touchend", (e) => {
        if (
          e.target === lightbox ||
          (isGridView &&
            !e.target.closest(".lightbox-grid img") &&
            e.target !== showAll)
        ) {
          if (isGridView) {
            lightbox.classList.remove("active");
          } else {
            lightbox.classList.remove("active");
          }
        }
      });
      lightbox.dataset.hasClickListeners = "true";
    }

    if (!leftButton.dataset.hasClickListener) {
      leftButton.addEventListener("click", () => {
        showImage(
          (currentIndex =
            currentIndex > 0 ? currentIndex - 1 : images.length - 1),
        );
      });
      leftButton.dataset.hasClickListener = "true";
    }

    if (!rightButton.dataset.hasClickListener) {
      rightButton.addEventListener("click", () => {
        showImage(
          (currentIndex =
            currentIndex < images.length - 1 ? currentIndex + 1 : 0),
        );
      });
      rightButton.dataset.hasClickListener = "true";
    }
  }

  // Custom Shortcuts
  function enableCustomShortcuts() {
    ["senrenFrontSettingsHandler", "senrenBackKeyHandler"].forEach((h) => {
      if (window[h]) document.removeEventListener("keydown", window[h]);
      window[h] = null;
    });

    const utils = {
      isTyping: () => {
        const active = document.activeElement;
        return active && ["INPUT", "TEXTAREA"].includes(active.tagName);
      },

      getVar: (name) => {
        const map = {
          "--toggle-settings-key": "toggleSettingsKey",
          "--toggle-picture-lightbox-grid-key": "togglePictureLightboxGridKey",
          "--toggle-picture-lightbox-key": "togglePictureLightboxKey",
          "--toggle-custom-dark-mode-key": "toggleCustomDarkModeKey",
          "--toggle-image-key": "toggleImageKey",
        };
        const key = map[name];
        return key ? senrenConfig[key] : "";
      },
    };

    const actions = {
      settings: () => {
        const modal = document.getElementById("senren-settings-modal");
        const btn = document.querySelector(".toggle-settings-btn");

        if (modal) {
          modal.classList.toggle("active");
        } else if (btn) {
          btn.click();
        }
      },

      lightboxGrid: () => {
        const lb = document.getElementById("lightbox");
        const btn = document.getElementById("show-all");

        if (lb && !lb.classList.contains("active")) {
          const img =
            document.querySelector(
              '.picture-container img:not(.senren-filtered-image)[style*="display: block"]',
            ) || document.querySelector(".picture-container img:not(.senren-filtered-image)");

          img?.click();
          setTimeout(() => btn?.click(), 10);
        } else if (btn) {
          btn.click();
        }
      },

      lightbox: () => {
        const lb = document.getElementById("lightbox");

        if (lb?.classList.contains("active")) {
          lb.classList.remove("active");

          const grid = document.querySelector(".lightbox-grid");
          if (grid) grid.remove();

          const showAll = document.getElementById("show-all");
          if (showAll) showAll.textContent = "Show All";

          const navs = document.querySelectorAll(".lightbox-nav");
          navs.forEach((n) => (n.style.display = ""));
        } else {
          const imgs = document.querySelectorAll(".picture-container img:not(.senren-filtered-image)");
          const visible =
            Array.from(imgs).find(
              (i) => getComputedStyle(i).display !== "none",
            ) || imgs[0];

          visible?.click();
        }
      },

      customDarkMode: () => {
        const dmBtn = document.querySelector(".toggle-custom-dark-mode");

        if (dmBtn) dmBtn.click();
      },

      imageToggle: () => {
        const wrap = document.querySelector(".back");
        const btn = document.querySelector(".header .show-btn");

        if (wrap && btn) {
          const isHidden = wrap.classList.toggle("image-removed");

          localStorage.setItem("senrenImageHidden", isHidden);
          btn.style.setProperty(
            "display",
            isHidden ? "flex" : "none",
            "important",
          );

          if (typeof dynamicCardHeight === "function") dynamicCardHeight();
        }
      },
    };

    if (window.senrenBackKeyHandler) {
      document.removeEventListener("keydown", window.senrenBackKeyHandler);
      window.senrenBackKeyHandler = null;
    }

    window.senrenBackKeyHandler = (e) => {
      if (utils.isTyping()) return;

      // Use the existing image controls so keyboard and mouse navigation share
      // the current image, wrapping, filtering, and lightbox behavior.
      if ((e.key === "9" || e.key === "0") && !e.ctrlKey && !e.altKey &&
          !e.metaKey && !e.shiftKey && !e.repeat) {
        if (document.activeElement?.matches("select") ||
            document.activeElement?.isContentEditable ||
            document.querySelector("#senren-settings-modal.active")) return;
        const images = document.querySelectorAll(".picture-container img:not(.senren-filtered-image)");
        if (images.length < 2) return;
        const lightbox = document.getElementById("lightbox");
        const inLightbox = lightbox?.classList.contains("active");
        if (inLightbox && lightbox.querySelector(".lightbox-grid")) return;
        if (!inLightbox && document.querySelector(".back.image-removed")) return;
        const direction = e.key === "9" ? "left" : "right";
        const button = document.querySelector(inLightbox
          ? `#lightbox .lightbox-nav.${direction}`
          : `.picture-container .nav-arrow.${direction}`);
        if (!button) return;
        e.preventDefault();
        e.stopPropagation();
        button.click();
        return;
      }

      const shortcuts = [
        { key: senrenConfig.toggleSettingsKey, action: actions.settings },
        {
          key: senrenConfig.togglePictureLightboxGridKey,
          action: actions.lightboxGrid,
        },
        {
          key: senrenConfig.togglePictureLightboxKey,
          action: actions.lightbox,
        },
        {
          key: senrenConfig.toggleCustomDarkModeKey,
          action: actions.customDarkMode,
        },
        { key: senrenConfig.toggleImageKey, action: actions.imageToggle },
      ];

      for (const item of shortcuts) {
        const keyStr = item.key;

        if (!keyStr) continue;

        const config = parseKeyConfig(keyStr);

        if (isKeyMatch(e, config)) {
          e.preventDefault();
          e.stopPropagation();

          item.action();
          break;
        }
      }
    };

    document.addEventListener("keydown", window.senrenBackKeyHandler, {signal:window.senrenCardController?.signal});
  }

  // Filter out tiny divider / icon / dash images
  function filterTinyImages() {
    const signal = window.senrenCardController?.signal;
    const skipBlobCheck = window.senrenConfig?.collectGlossaryImages === "true";
    let blobChecks = 0;
    document.querySelectorAll(".picture-container img").forEach((img) => {
      if (img.dataset.senrenFilterStarted) return;
      img.dataset.senrenFilterStarted = "true";
      const check = async () => {
        img.removeEventListener("load", check);
        img.removeEventListener("error", check);
        if (!img.isConnected || signal?.aborted) return;
        const w = img.naturalWidth, h = img.naturalHeight;
        let tiny = w > 0 && h > 0 && (w <= 24 || h <= 24 || (w <= 32 && h <= 32));
        if (!tiny && !skipBlobCheck && blobChecks < 6 && (!w || !h || w <= 160 || h <= 160)) {
          blobChecks++;
          try {
            const response = await fetch(img.src, {signal});
            if (response.ok) tiny = (await response.blob()).size < 2000;
          } catch (_) { /* Keep images when unavailable or cancelled. */ }
        }
        if (!img.isConnected || signal?.aborted) return;
        if (tiny) {
          img.classList.add("senren-filtered-image");
          img.style.setProperty("display", "none", "important");
          window.senrenRefreshPictures?.();
        }
      };
      if (img.complete) check();
      else {
        img.addEventListener("load", check, {once:true, signal});
        img.addEventListener("error", check, {once:true, signal});
      }
    });
  }

  // Init
  function senrenInitDeferred() {
    const back = document.querySelector(".back");
    if (!back || back._senrenDeferredDone) return;
    back._senrenDeferredDone = true;
    let refreshFrame = 0;
    window.senrenRefreshPictures = () => {
      if (refreshFrame || !back.isConnected) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        if (!back.isConnected) return;
        window.senrenRefreshScenes?.();
        enableImageSwitching();
        enableLightbox();
        filterTinyImages();
        window.dynamicCardHeight?.();
      });
    };
    window.senrenCardController?.signal.addEventListener("abort", () => cancelAnimationFrame(refreshFrame), {once:true});
    window.senrenInitDictionaryHover(back);
    enableImageSwitching();
    enableLightbox();
    // A compact layout can still have a keyboard (for example, a resized
    // laptop window). Keep shortcuts available independently of card width.
    enableCustomShortcuts();
    filterTinyImages();
  }

  window.senrenInitDictionaryHover = (root) => {
    if (window.SENREN_HAS_HOVER !== false) jitendexHover(root);
  };

  window.senrenInitDeferred = senrenInitDeferred;
  senrenInitDeferred();
})();
