/*
 * TourneTooltipDelay: Discord makes a tooltip the moment the pointer touches something, so sweeping down the server
 * list, folders or DMs builds and throws away one per row. This holds each tooltip back until the pointer has rested
 * for a moment (450 ms by default); a sweep makes none at all.
 *
 * Copy this folder into Vencord's src/userplugins/ and build (see tools/vencord/Install-TourneTooltipDelay.ps1).
 */

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { waitFor } from "@webpack";

const settings = definePluginSettings({
    delay: {
        type: OptionType.NUMBER,
        description: "Milliseconds the pointer has to rest on something before its tooltip is made",
        default: 450
    }
});

let proto: any;
let original: ((...args: any[]) => boolean) | undefined;

export default definePlugin({
    name: "TourneTooltipDelay",
    description: "Tooltips only after the pointer rests a moment, so sweeping across lists stays smooth",
    authors: [{ name: "Tourne", id: 0n }],
    enabledByDefault: true,
    settings,

    start() {
        waitFor(m => m.prototype?.shouldShowTooltip && m.prototype.render, Tooltip => {
            if (original) return;
            proto = Tooltip.prototype;
            original = proto.shouldShowTooltip;
            proto.shouldShowTooltip = function (this: any, ...args: any[]) {
                const wants = original!.apply(this, args);
                // componentDidUpdate also asks about the props and state from before: that answer (not showing yet)
                // leaves the wait alone. It used to reset it, so tooltips such as Platform Indicators' never came.
                if (args.length >= 2 && args[1] !== this.state) return wants;
                if (!wants || this.props?.forceOpen) {
                    if (this.tourneTimer) clearTimeout(this.tourneTimer);
                    this.tourneTimer = 0;
                    this.tourneReady = false;
                    return wants;
                }
                if (this.tourneReady) return true;
                if (!this.tourneTimer) {
                    this.tourneTimer = setTimeout(() => {
                        this.tourneTimer = 0;
                        this.tourneReady = true;
                        // (its target found now, as Discord does when a tooltip starts showing: a forced redraw alone
                        // compares the same state twice and never finds it)
                        if (!this.hasDomElement && this.setDomElement) {
                            try {
                                this.setDomElement();
                            } catch {
                                this.forceUpdate?.();
                            }
                        } else {
                            this.forceUpdate?.();
                        }
                    }, settings.store.delay);
                }
                return false;
            };
        });
    },

    stop() {
        if (proto && original) proto.shouldShowTooltip = original;
        original = undefined;
    }
});
