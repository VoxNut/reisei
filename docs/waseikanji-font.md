The font version of 和製漢字の辞典 uses dictionary-specific private-use
characters. W+644 (あからさま), for example, is U+F0284 and maps to
`gaiji_0644` in **WaseiKanji Gaiji**. A general CJK font cannot supply that
dictionary-specific mapping.

For Anki, copy the dictionary's matching `WaseiKanjiGaiji.otf` into
`collection.media` as `_WaseiKanjiGaiji.otf`. Senren's card CSS loads the
installed font when available, and otherwise loads this media file. Sync media
to make the font available to AnkiMobile and AnkiDroid. The third-party font
binary is supplied separately, like the existing Klee/Noto font assets.

For Yomitan on Windows, install the matching font and append
`yomitan-waseikanji-font.css` to the popup's custom CSS. It uses `local()`;
`url('_WaseiKanjiGaiji.otf')` in a browser extension does not refer to Anki's
media folder. If the browser was open when the font was installed, restart it.

Only dictionary elements marked `gaiji_font` use this special font. Ordinary
dictionary text continues to use the selected typography.
