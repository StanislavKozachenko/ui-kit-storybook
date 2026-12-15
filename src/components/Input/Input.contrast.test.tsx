import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import "../../globals.css";
import { Input } from "./Input";

type Rgb = [number, number, number];

function parseHsl(value: string): Rgb {
    const [h, s, l] = value.trim().split(/\s+/).map((part) => Number.parseFloat(part));
    const saturation = s / 100;
    const lightness = l / 100;
    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const hue = ((h % 360) + 360) % 360 / 60;
    const x = chroma * (1 - Math.abs((hue % 2) - 1));
    const [r, g, b] =
        hue < 1 ? [chroma, x, 0] :
        hue < 2 ? [x, chroma, 0] :
        hue < 3 ? [0, chroma, x] :
        hue < 4 ? [0, x, chroma] :
        hue < 5 ? [x, 0, chroma] :
        [chroma, 0, x];
    const m = lightness - chroma / 2;
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function parseRgb(value: string): Rgb {
    const [r, g, b] = value.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    return [r, g, b];
}

function luminance([r, g, b]: Rgb): number {
    const [rs, gs, bs] = [r, g, b].map((channel) => {
        const value = channel / 255;
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrast(first: Rgb, second: Rgb): number {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
}

function token(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name);
}

afterEach(() => {
    document.documentElement.classList.remove("dark");
});

describe("Input color contrast", () => {
    it("keeps the error color readable on the light background", () => {
        const error = parseHsl(token("--error"));
        const background = parseHsl(token("--background"));

        expect(contrast(error, background)).toBeGreaterThanOrEqual(4.5);
    });

    it("keeps the error color readable on the dark background", () => {
        document.documentElement.classList.add("dark");

        const error = parseHsl(token("--error"));
        const background = parseHsl(token("--background"));

        expect(contrast(error, background)).toBeGreaterThanOrEqual(4.5);
    });

    it("renders the error border with the error color instead of the destructive surface color", async () => {
        await render(<Input label="Email" errorText="Required" />);

        const input = document.querySelector('input[data-slot="input"]')!;
        const border = parseRgb(getComputedStyle(input).borderTopColor);
        const error = parseHsl(token("--error"));

        expect(contrast(border, error)).toBeCloseTo(1, 1);
    });
});
