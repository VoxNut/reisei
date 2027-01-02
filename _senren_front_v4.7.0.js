var senrenConfig = {};

    // Deck Presets
    (function () {
        const themeRuntime = window.SenrenTheme;
        const themeScopedPresetVars = new Set(
            themeRuntime?.themeScopedVariables || [],
        );

        const shouldApplyDeckPresetVar = (settings, key) => {
            if (!key.startsWith("--") || key === "--theme-mode") return false;
            return !(
                themeRuntime?.getActive() !== "nord" &&
                themeScopedPresetVars.has(key)
            );
        };

        // Apply cached settings
        const meta = document.getElementById("senren-metadata");
        const currentDeck = meta ? meta.getAttribute("data-deck") : null;

        if (!currentDeck) return;

        try {
            const linksJson = localStorage.getItem("senren_deck_presets_cache");
            const presetsJson = localStorage.getItem("senren_presets_cache");

            if (linksJson && presetsJson) {
                const links = JSON.parse(linksJson);
                const presets = JSON.parse(presetsJson);
                const targetPresetName = links[currentDeck];

                if (targetPresetName && presets[targetPresetName]) {
                    const settings = presets[targetPresetName];
                    for (const [key, val] of Object.entries(settings)) {
                        if (shouldApplyDeckPresetVar(settings, key)) {
                            document.documentElement.style.setProperty(
                                key,
                                val,
                            );
                            localStorage.setItem("senren_" + key, val);
                        }
                    }
                } else if (
                    sessionStorage.getItem("senren_deck_preset_applied") ===
                    "true"
                ) {
                    const activeName = presets["_active"] || "Default";
                    if (presets[activeName]) {
                        const settings = presets[activeName];
                        for (const [key, val] of Object.entries(settings)) {
                            if (shouldApplyDeckPresetVar(settings, key)) {
                                document.documentElement.style.setProperty(
                                    key,
                                    val,
                                );
                                localStorage.setItem("senren_" + key, val);
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error("Sync deck style error:", e);
        }

        // Update cache if deck changed
        (async function () {
            const lastDeck = sessionStorage.getItem("senren_last_deck");
            if (currentDeck === lastDeck) return;

            try {
                const linksRes = await fetch(
                    `_senren_deck_presets.js?t=${Date.now()}`,
                );
                const presetsRes = await fetch(
                    `_senren_presets.js?t=${Date.now()}`,
                );

                if (linksRes.ok && presetsRes.ok) {
                    const links = await linksRes.json();
                    const presets = await presetsRes.json();

                    localStorage.setItem(
                        "senren_deck_presets_cache",
                        JSON.stringify(links),
                    );
                    localStorage.setItem(
                        "senren_presets_cache",
                        JSON.stringify(presets),
                    );

                    const targetPresetName = links[currentDeck];
                    if (targetPresetName && presets[targetPresetName]) {
                        sessionStorage.setItem(
                            "senren_deck_preset_applied",
                            "true",
                        );
                    } else {
                        sessionStorage.removeItem("senren_deck_preset_applied");
                    }
                }
            } catch (e) {
                console.error("Async deck sync error:", e);
            }
            sessionStorage.setItem("senren_last_deck", currentDeck);
        })();
    })();

    // Remove duplicate listeners
    if (window.senrenFrontSettingsHandler) {
        document.removeEventListener(
            "keydown",
            window.senrenFrontSettingsHandler,
        );
        window.senrenFrontSettingsHandler = null;
    }
    if (window.senrenBackKeyHandler) {
        document.removeEventListener("keydown", window.senrenBackKeyHandler);
        window.senrenBackKeyHandler = null;
    }

    // Helper functions for shortcuts
    function parseKeyConfig(configStr) {
        if (!configStr) return null;
        const parts = configStr
            .toLowerCase()
            .split(/[\s+]+/)
            .filter((p) => p);
        if (parts.length === 0) return null;

        const key = parts.pop();
        return {
            key: key,
            ctrl: parts.includes("ctrl") || parts.includes("control"),
            alt: parts.includes("alt"),
            shift: parts.includes("shift"),
            meta: parts.includes("meta") || parts.includes("cmd"),
        };
    }

    function isKeyMatch(event, config) {
        if (!config) return false;
        return (
            event.key.toLowerCase() === config.key &&
            event.ctrlKey === config.ctrl &&
            event.altKey === config.alt &&
            event.shiftKey === config.shift &&
            event.metaKey === config.meta
        );
    }

    // Theme toggle
    function darkMode() {
        if (!window.SenrenTheme) return;
        const button = document.querySelector(".toggle-custom-dark-mode");
        window.SenrenTheme.apply();

        if (button && !button.dataset.hasClickListener) {
            button.addEventListener("click", () => {
                window.SenrenTheme.cycle();
            });
            button.dataset.hasClickListener = "true";
        }
    }

    // Toggles visibility of word/sentence
    function toggleVisibility(wrapperId, innerElementId) {
        const wrapper = document.getElementById(wrapperId);
        const innerElement = document.getElementById(innerElementId);

        if (wrapper && innerElement) {
            const isExpanded = wrapper.classList.contains("expanded");
            if (wrapperId === "hint-wrapper") {
                document.querySelector('.hint-btn')?.setAttribute('aria-expanded', String(!isExpanded));
            }

            if (!isExpanded) {
                const scrollHeight = innerElement.scrollHeight + "px";
                wrapper.style.maxHeight = scrollHeight;
                wrapper.classList.add("expanded");
            } else {
                wrapper.style.maxHeight = wrapper.scrollHeight + "px";
                requestAnimationFrame(() => {
                    wrapper.classList.remove("expanded");
                    wrapper.style.maxHeight = "0px";
                });
            }
        }
    }

    // Shows or hides the audio card sentence based on CSS variables
    function initializeAudioSentenceState() {
        const isAudioCard =
            document.getElementById("senren-metadata")?.getAttribute("data-audio-card") ===
            "true";
        if (!isAudioCard) {
            return;
        }

        const wrapper = ELS.sentenceWrapperAudio;
        const innerElement = ELS.sentenceAudio;

        if (wrapper && innerElement) {
            const expandByDefault = senrenConfig.audioSentenceDefaultExpanded;

            if (expandByDefault === "true") {
                const originalWrapperTransition = wrapper.style.transition;
                const originalInnerElementTransition =
                    innerElement.style.transition;

                wrapper.style.transition = "none";
                innerElement.style.transition = "none";

                requestAnimationFrame(() => {
                    const scrollHeight = innerElement.scrollHeight + "px";
                    wrapper.style.maxHeight = scrollHeight;
                    wrapper.classList.add("expanded");

                    requestAnimationFrame(() => {
                        wrapper.style.transition = originalWrapperTransition;
                        innerElement.style.transition =
                            originalInnerElementTransition;
                    });
                });
            }
        }
    }

    // Shows or hides the word card sentence based on CSS variables
    function initializeSentenceState() {
        const wrapper = ELS.sentenceWrapper;
        const innerElement = ELS.sentence;

        if (wrapper && innerElement) {
            const expandByDefault = senrenConfig.wordSentenceDefaultExpanded;

            if (expandByDefault === "true") {
                const originalWrapperTransition = wrapper.style.transition;
                const originalInnerElementTransition =
                    innerElement.style.transition;

                wrapper.style.transition = "none";
                innerElement.style.transition = "none";

                requestAnimationFrame(() => {
                    const scrollHeight = innerElement.scrollHeight + "px";
                    wrapper.style.maxHeight = scrollHeight;
                    wrapper.classList.add("expanded");

                    requestAnimationFrame(() => {
                        wrapper.style.transition = originalWrapperTransition;
                        innerElement.style.transition =
                            originalInnerElementTransition;
                    });
                });
            }
        }
    }

    // Shows or hides the hint based on CSS variables
    function initializeHintState() {
        const wrapper = ELS.hintWrapper;
        const innerElement = ELS.hintContent;

        if (wrapper && innerElement) {
            const expandByDefault = senrenConfig.hintDefaultExpanded;
            document.querySelector('.hint-btn')?.setAttribute('aria-expanded',
                String(expandByDefault === "true" || wrapper.classList.contains("expanded")));

            if (expandByDefault === "true") {
                const originalWrapperTransition = wrapper.style.transition;
                const originalInnerElementTransition =
                    innerElement.style.transition;

                wrapper.style.transition = "none";
                innerElement.style.transition = "none";

                requestAnimationFrame(() => {
                    const scrollHeight = innerElement.scrollHeight + "px";
                    wrapper.style.maxHeight = scrollHeight;
                    wrapper.classList.add("expanded");

                    requestAnimationFrame(() => {
                        wrapper.style.transition = originalWrapperTransition;
                        innerElement.style.transition =
                            originalInnerElementTransition;
                    });
                });
            }
        }
    }

    // Groups text and audio into navigable scenes
    function enableFrontSceneSwitching() {
        let initialPlayTimeout;
        let replayTimeout;

        const textContainers = [ELS.sentence, ELS.sentenceAudio].filter(
            Boolean,
        );

        const audioWrapper = ELS.sentenceAudioContainer;
        let audioParts = [];
        if (audioWrapper) {
            audioParts = Array.from(audioWrapper.children).filter((el) => {
                return (
                    el.classList.contains("soundLink") ||
                    el.classList.contains("replay-button") ||
                    el.tagName === "AUDIO"
                );
            });
        }

        let hasSplitText = false;
        let textSlideCount = 0;

        textContainers.forEach((container) => {
            if (container.getAttribute("data-split-done")) {
                const existingParts = container.querySelectorAll(
                    ".split-sentence-part",
                );
                if (existingParts.length > 0) {
                    hasSplitText = true;
                    textSlideCount = Math.max(
                        textSlideCount,
                        existingParts.length,
                    );
                }
                return;
            }

            const groupWrappers = Array.from(
                container.querySelectorAll(".group"),
            ).filter((el) => el.textContent.trim().length > 0);

            if (groupWrappers.length > 0) {
                const parts = groupWrappers.map((el) => el.outerHTML);
                container.innerHTML = "";
                parts.forEach((partHTML, index) => {
                    const div = document.createElement("div");
                    div.classList.add("split-sentence-part");
                    div.innerHTML = partHTML;
                    div.style.display = index === 0 ? "block" : "none";
                    container.appendChild(div);
                });
                container.setAttribute("data-split-done", "true");
                hasSplitText = true;
                textSlideCount = Math.max(textSlideCount, parts.length);
            }
        });

        let totalSlides = Math.max(textSlideCount, audioParts.length);

        if (totalSlides <= 1) {
            return;
        }

        const frontContainer = ELS.front;
        if (frontContainer && !frontContainer.querySelector(".sentence-nav")) {
            const arrowLeft = document.createElement("div");
            arrowLeft.className = "sentence-nav left";
            frontContainer.appendChild(arrowLeft);
            const arrowRight = document.createElement("div");
            arrowRight.className = "sentence-nav right";
            frontContainer.appendChild(arrowRight);

            [arrowLeft, arrowRight].forEach((arrow) => {
                arrow.addEventListener("click", (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                    const direction = arrow.classList.contains("left") ? -1 : 1;
                    changeScene(direction);
                });
            });
        }

        let currentIndex = 0;

        function changeScene(direction) {
            currentIndex += direction;
            if (currentIndex >= totalSlides) currentIndex = 0;
            else if (currentIndex < 0) currentIndex = totalSlides - 1;
            updateDisplay(true);
        }

        const baseWaitTime = 100;
        const timePerChar = 150;

        const readingEl = ELS.hiddenReading;
        let charCount = 5;

        if (readingEl) {
            const targetEl = readingEl.querySelector("li") || readingEl;
            let rawText = targetEl.textContent || "";

            let cleanedText = rawText.replace(REGEX.KANA_MODIFIERS, "");

            cleanedText = cleanedText.replace(
                /[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/g,
                "",
            );

            let effectiveCount = cleanedText.length;

            const narrowMatches = cleanedText.match(REGEX.NARROW_VOWELS);

            if (narrowMatches) {
                effectiveCount -= narrowMatches.length * 0.3;
            }

            charCount = Math.round(effectiveCount);

            if (charCount < 1) charCount = 1;
        }

        let SENTENCE_DELAY;

        const hasWordAudio = !!ELS.wordAudio?.querySelector(
            ".soundLink, .replaybutton, .replay-button, audio",
        );

        if (!hasWordAudio) {
            SENTENCE_DELAY = 0;
        } else {
            if (charCount === 2) SENTENCE_DELAY = 550;
            else if (charCount === 3) SENTENCE_DELAY = 650;
            else if (charCount === 4) SENTENCE_DELAY = 700;
            else if (charCount === 5) SENTENCE_DELAY = 850;
            else if (charCount === 6) SENTENCE_DELAY = 1000;
            else if (charCount === 7) SENTENCE_DELAY = 1080;
            else if (charCount === 8) SENTENCE_DELAY = 1150;
            else SENTENCE_DELAY = baseWaitTime + charCount * timePerChar;
        }

        const handleFrontShortcuts = (e) => {
            if (
                document.activeElement &&
                ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
            )
                return;

            const cssVal = senrenConfig.sceneReplayShortcutKey;
            const replayConfig = parseKeyConfig(cssVal) || {
                key: "w",
                ctrl: false,
                alt: false,
                shift: false,
                meta: false,
            };

            if (isKeyMatch(e, replayConfig)) {
                e.preventDefault();
                e.stopPropagation();
                if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                if (replayTimeout) clearTimeout(replayTimeout);

                document.querySelectorAll("audio").forEach((a) => {
                    try {
                        a.pause();
                        a.currentTime = 0;
                    } catch (e) {}
                });

                const wordAudioContainer = ELS.wordAudio;
                const wordAudioBtn = wordAudioContainer
                    ? wordAudioContainer.querySelector(
                          ".soundLink, .replaybutton, .replay-button",
                      )
                    : null;

                if (wordAudioBtn) {
                    wordAudioBtn.click();
                }

                const replayLoadOffset = 200;
                const delay = wordAudioBtn
                    ? SENTENCE_DELAY + replayLoadOffset
                    : 0;

                replayTimeout = setTimeout(() => {
                    updateDisplay(true);
                }, delay);

                return;
            }

            if (e.ctrlKey && e.key === "j") {
                e.preventDefault();
                e.stopPropagation();
                if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                if (replayTimeout) clearTimeout(replayTimeout);
                changeScene(-1);
            } else if (e.ctrlKey && e.key === "k") {
                e.preventDefault();
                e.stopPropagation();
                if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                if (replayTimeout) clearTimeout(replayTimeout);
                changeScene(1);
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                e.stopPropagation();
                if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                if (replayTimeout) clearTimeout(replayTimeout);
                changeScene(-1);
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                e.stopPropagation();
                if (initialPlayTimeout) clearTimeout(initialPlayTimeout);
                if (replayTimeout) clearTimeout(replayTimeout);
                changeScene(1);
            }
        };

        if (window.currentSceneKeyHandler) {
            document.removeEventListener(
                "keydown",
                window.currentSceneKeyHandler,
            );
            window.currentSceneKeyHandler = null;
        }
        window.currentSceneKeyHandler = handleFrontShortcuts;
        document.addEventListener("keydown", handleFrontShortcuts, {signal:window.senrenCardController?.signal});

        function updateDisplay(playAudio) {
            textContainers.forEach((container) => {
                const parts = container.querySelectorAll(
                    ".split-sentence-part",
                );
                if (parts.length > 0) {
                    parts.forEach((part, i) => {
                        part.style.display =
                            i === currentIndex ? "block" : "none";
                    });
                    const wrapper = container.closest(".expanded");
                    if (wrapper)
                        wrapper.style.maxHeight = container.scrollHeight + "px";
                }
            });

            if (audioParts.length > 0) {
                audioParts.forEach((btn, i) => {
                    const shouldShow =
                        i === currentIndex || audioParts.length === 1;
                    if (shouldShow) {
                        btn.style.setProperty(
                            "display",
                            "inline-flex",
                            "important",
                        );
                    } else {
                        btn.style.setProperty("display", "none", "important");
                    }
                });
            }

            if (playAudio && audioParts.length > 0) {
                let target = audioParts[currentIndex];
                if (!target && audioParts.length === 1) target = audioParts[0];

                if (target) {
                    if (typeof target.click === "function") target.click();
                    else {
                        const trigger = target.querySelector(
                            ".soundLink, .replaybutton, .replay-button",
                        );
                        if (trigger) trigger.click();
                    }
                }
            }
        }

        updateDisplay(false);

        const muteNsfw = senrenConfig.muteNsfwAudio;

        if (muteNsfw !== "true") {
            initialPlayTimeout = setTimeout(() => {
                updateDisplay(true);
            }, SENTENCE_DELAY);
        }
    }

    // Enables custom shortcuts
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
                    "--toggle-custom-dark-mode-key": "toggleCustomDarkModeKey",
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

            customDarkMode: () => {
                const dmBtn = document.querySelector(
                    ".toggle-custom-dark-mode",
                );

                if (dmBtn) dmBtn.click();
            },
        };

        window.senrenFrontSettingsHandler = (e) => {
            if (utils.isTyping()) return;

            const shortcuts = [
                {
                    key: senrenConfig.toggleSettingsKey,
                    action: actions.settings,
                },
                {
                    key: senrenConfig.toggleCustomDarkModeKey,
                    action: actions.customDarkMode,
                },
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

        document.addEventListener("keydown", window.senrenFrontSettingsHandler, {signal:window.senrenCardController?.signal});
    }

    // Adjusts word size based on character length
    function dynamicWordSize() {
        const wordElements = ELS.words;

        wordElements.forEach((wordElement) => {
            if (wordElement) {
                const rubyElement = wordElement.querySelector("ruby");
                let content = "";

                if (rubyElement) {
                    content = rubyElement.childNodes[0].textContent.trim();
                } else {
                    content = wordElement.textContent.trim();
                }

                // Strip disambiguation parentheses: のに (Despite) → のに
                content = content.replace(/\s*\(.*?\)\s*$/, "").trim();
                if (!rubyElement && !wordElement.querySelector("img")) {
                    wordElement.textContent = content;
                }

                const contentLength = content.length;
                const classNumber = Math.min(contentLength, 9);

                wordElement.classList.add(`length-${classNumber}`);
            }
        });
    }

    (function () {
        window.senrenUpdateConfig = function () {
            // Regex Cache
            window.REGEX = {
                KANA_MODIFIERS: /[\s\u3099\u309A\u309B\u309C]/g,
                NARROW_VOWELS:
                    /[いきしちにひみりぎじぢびぴイキシチニヒミリギジヂビピうくすつぬふむるぐずづぶぷウクスツヌフムルグズヅブプ]/g,
            };

            // DOM Cache
            window.ELS = {
                word: document.getElementById("word"),
                sentence: document.getElementById("sentence"),
                sentenceAudio: document.getElementById("sentence-audio"),
                sentenceWrapper: document.getElementById("sentence-wrapper"),
                sentenceWrapperAudio: document.getElementById(
                    "sentence-wrapper-audio",
                ),
                hiddenReading: document.getElementById("hiddenReading"),
                sentenceAudioContainer:
                    document.getElementById("sentenceAudio"),
                wordAudio: document.getElementById("wordAudio"),
                words: document.querySelectorAll("#word"),
                front: document.querySelector(".front"),
                hintWrapper: document.getElementById("hint-wrapper"),
                hintContent: document.getElementById("hint-content"),
            };

            const style = getComputedStyle(document.documentElement);
            const getVar = (prop) =>
                style.getPropertyValue(prop).trim().toLowerCase();

            // Sentence
            senrenConfig.audioSentenceDefaultExpanded = getVar(
                "--audio-sentence-default-expanded",
            );
            senrenConfig.wordSentenceDefaultExpanded = getVar(
                "--word-sentence-default-expanded",
            );

            // Hint
            senrenConfig.hintDefaultExpanded = getVar(
                "--hint-default-expanded",
            );

            // Audio
            senrenConfig.muteNsfwAudio = getVar("--mute-nsfw-audio");

            // Keys
            senrenConfig.sceneReplayShortcutKey = getVar(
                "--scene-replay-shortcut-key",
            );
            senrenConfig.toggleSettingsKey = getVar("--toggle-settings-key");
            senrenConfig.toggleCustomDarkModeKey = getVar(
                "--toggle-custom-dark-mode-key",
            );
        };

        // Initial load
        window.senrenUpdateConfig();

        window.IS_MOBILE =
            document.documentElement.classList.contains("mobile") ||
            document.body.classList.contains("mobile");
        window.SENREN_COMPACT_VIEW =
            window.IS_MOBILE ||
            (window.matchMedia &&
                window.matchMedia("(max-width: 1050px)").matches);
        window.SENREN_HAS_HOVER = !(
            window.matchMedia && window.matchMedia("(hover: none)").matches
        );

        const delayedFunctions =
            window.requestIdleCallback ||
            function (cb) {
                return setTimeout(cb, 1);
            };

        // Initializes immediate functions
        function init() {
            darkMode();
            dynamicWordSize();
            initializeAudioSentenceState();
            initializeSentenceState();
            initializeHintState();
            enableFrontSceneSwitching();
            setupSettingsButton();
        }

        window.senrenLoadSettingsMenu = function (callback) {
            if (window.senrenBuildMenu) {
                if (callback) callback();
                return;
            }
            const script = document.createElement("script");
            script.src = "_senren_settings_v4.7.0.js?v=image-background-1";
            script.onload = () => {
                setTimeout(callback, 100);
            };
            document.body.appendChild(script);
        };

        function setupSettingsButton() {
            const btn = document.querySelector(".toggle-settings-btn");
            if (btn && !btn.dataset.hasLazyLoadListener) {
                btn.dataset.hasLazyLoadListener = "true";
                btn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    const modal = document.getElementById("senren-settings-modal");
                    if (modal) {
                        modal.classList.add("active");
                        if (window.renderPresetUI) window.renderPresetUI();
                    } else {
                        window.senrenLoadSettingsMenu(() => {
                            const m = document.getElementById("senren-settings-modal");
                            if (m) {
                                m.classList.add("active");
                                if (window.renderPresetUI) window.renderPresetUI();
                            }
                        });
                    }
                });
            }
        }

        // initializes deferred functions
        function initDeferred() {
            const signal = window.senrenCardController?.signal;
            delayedFunctions(() => {
                if (signal?.aborted) return;
                // Keyboard availability does not depend on window width.
                enableCustomShortcuts();
            });
        }

        init();
        initDeferred();
    })();

    void "_senren_settings_v4.7.0.css";
    void "_senren_defaults_v4.7.0.css";
    void "_senren_deck_presets.js";
    void "_senren_presets.js";
