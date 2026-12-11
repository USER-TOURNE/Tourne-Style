/*
 * TourneIcons: marks every spot where the Tourne look draws one of Tourne's own icons with data-tourne-icon="<name>"
 * (and the emoji button's sprite with data-tourne-sprite), once, as Discord builds its page. The theme's icon rules then
 * match only that attribute. Without this, those rules had to name Discord's classes and labels, and Discord toggles
 * classes on every row while the pointer sweeps a list, so the browser re-checked all of them each time: the DM list,
 * server list and folders were choppy with the icon rules on and smooth without (split tests, 2026-10-31).
 *
 * The list of spots is spots.ts, generated with the CSS by icon-packs/tourne-ui/discord-icons-block.py.
 * Copy this folder into Vencord's src/userplugins/ and build, like TourneTooltipDelay.
 */

import definePlugin from "@utils/types";

import { EMOJI_BUTTON, EMOJI_SPRITE, SPOTS } from "./spots";

const ATTR = "data-tourne-icon";
const SPRITE = "data-tourne-sprite";

let observer: MutationObserver | undefined;
let queued: Set<Element> | undefined;
let frame = 0;

function matches(el: Element, selector: string): boolean {
    try {
        return el.matches(selector);
    } catch {
        return false;
    }
}

/** Marks el itself, if it is a spot. */
function tagOne(el: Element) {
    let icon: string | undefined;
    for (const [selector, name] of SPOTS) if (matches(el, selector)) icon = name;
    if (icon) el.setAttribute(ATTR, icon);
    else if (el.hasAttribute(ATTR)) el.removeAttribute(ATTR);
}

/** Marks every spot in and under root. Later rows of SPOTS win, like the cascade did. */
function tagWithin(root: Element) {
    for (const [selector, icon] of SPOTS) {
        let found: NodeListOf<Element>;
        try {
            found = root.querySelectorAll(selector);
        } catch {
            continue;
        }
        found.forEach(el => el.setAttribute(ATTR, icon));
        if (matches(root, selector)) root.setAttribute(ATTR, icon);
    }
    root.querySelectorAll(EMOJI_BUTTON).forEach(button => {
        button.setAttribute(ATTR, "emoji");
        button.querySelectorAll(EMOJI_SPRITE).forEach(sprite => sprite.setAttribute(SPRITE, ""));
    });
}

function flush() {
    frame = 0;
    const roots = queued;
    queued = undefined;
    if (!roots) return;
    for (const root of roots) if (root.isConnected) tagWithin(root);
}

function queue(root: Element) {
    (queued ??= new Set()).add(root);
    if (!frame) frame = requestAnimationFrame(flush);
}

export default definePlugin({
    name: "TourneIcons",
    description: "Marks the spots where the Tourne look draws its own icons, so the theme's icon rules stay cheap",
    authors: [{ name: "Tourne", id: 0n }],
    enabledByDefault: true,

    start() {
        tagWithin(document.body);
        observer = new MutationObserver(records => {
            for (const r of records) {
                if (r.type === "attributes") {
                    // a label or state that picks the icon changed (Mute to Unmute, a checked button): re-mark that one
                    if (r.target instanceof Element) tagOne(r.target);
                    continue;
                }
                r.addedNodes.forEach(n => { if (n instanceof Element) queue(n); });
            }
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["aria-label", "aria-checked"]
        });
    },

    stop() {
        observer?.disconnect();
        observer = undefined;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        queued = undefined;
        document.querySelectorAll(`[${ATTR}]`).forEach(el => el.removeAttribute(ATTR));
        document.querySelectorAll(`[${SPRITE}]`).forEach(el => el.removeAttribute(SPRITE));
    }
});
