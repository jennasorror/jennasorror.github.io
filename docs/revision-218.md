# Revision 218

The shared letter-resolving animation now uses the About heading's total timeline for both strings. The shorter homepage name no longer finishes earlier; its previously unmapped letters resolve through related letterforms too. Both use the same timing, reveal treatment and no caret, with static accessible text and reduced-motion support.

Restored the original Figma-style portrait thread appearance from system.css: 24px avatar, original toolbar, body padding, author labels and 13px reading text. Removed the later avatar-hiding, smaller-font and compact-padding overrides. Retained distributed pins and 8px side gaps. At tablet widths the portrait uses the available column; at 320px it has sufficient height for the original thread design. All three original-style expanded threads remain inside the image without covering a pin at 320, 375, 600, 768, 1024, 1280 and 1600px.

Added explicit spacing between footer identity and contacts: 50px actual vertical separation on stacked layouts and 92–128px horizontal separation on checked desktop widths. Copyright remains centered.

Homepage copy: Jenna Sorror is a UX designer and former journalist, guided by curiosity about people. Preserved animated role artwork, Iris name and emphasized curiosity phrase. Kept phrase wrapping tidy on desktop.

The test-site design-system control is now a component blueprint: icon, label and outline align to a grid on hover/focus, with a persistent active-page state. Updated its current component specimen and documentation.

The full release includes every current public asset, both typing animations and current font-weight transitions. Its only release difference is the original text Design system button, including its specimen/documentation. Export verification compares app.js, editorial.js and responsive.css byte-for-byte with the current site and verifies archive integrity and every listed file hash.
