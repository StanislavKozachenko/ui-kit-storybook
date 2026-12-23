import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import "../globals.css";
import { Button } from "./Button";
import { Input } from "./Input";

interface EmulationSession {
    send(
        method: "Emulation.setEmulatedMedia",
        params: { features: { name: string; value: string }[] }
    ): Promise<unknown>;
}

const setForcedColors = (value: "active" | "none") =>
    (cdp() as unknown as EmulationSession).send("Emulation.setEmulatedMedia", {
        features: [{ name: "forced-colors", value }],
    });

const cases: [string, ReactElement][] = [
    ["Button", <Button>Save</Button>],
    ["Button error", <Button error>Delete</Button>],
    ["Button destructive", <Button variant="destructive">Delete</Button>],
    ["Input", <Input label="Email" />],
    ["Input errorText", <Input label="Email" errorText="Required" />],
    ["Input aria-invalid", <Input label="Email" aria-invalid />],
];

function resolveColor(value: string): string {
    const probe = document.createElement("div");
    probe.style.color = value;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
}

async function focusByKeyboard(element: ReactElement) {
    await render(element);
    await userEvent.tab();

    const target = document.activeElement!;
    expect(target.matches("[data-slot]:focus-visible")).toBe(true);
    return getComputedStyle(target);
}

beforeEach(() => {
    const style = document.createElement("style");
    style.dataset.testStyle = "";
    style.textContent = "* { transition: none !important; }";
    document.head.append(style);
});

afterEach(async () => {
    document.documentElement.classList.remove("dark");
    document.querySelector("style[data-test-style]")?.remove();
    await setForcedColors("none");
});

describe("Focus indicator", () => {
    it.each(cases)("%s: should show an outline in forced colors mode", async (_name, element) => {
        await setForcedColors("active");
        const style = await focusByKeyboard(element);

        expect(style.outlineStyle).toBe("solid");
        expect(style.outlineWidth).toBe("2px");
    });

    it.each(cases)("%s: should use the theme background for the ring offset", async (_name, element) => {
        document.documentElement.classList.add("dark");
        const style = await focusByKeyboard(element);

        expect(style.boxShadow).toContain(`${resolveColor("hsl(var(--background))")} 0px 0px 0px 2px`);
    });

    describe.each(["light", "dark"])("%s theme", (theme) => {
        it.each(cases.filter(([name]) => name !== "Button" && name !== "Input"))(
            "%s: should use the opaque error color for the ring",
            async (_name, element) => {
                document.documentElement.classList.toggle("dark", theme === "dark");
                const style = await focusByKeyboard(element);

                expect(style.boxShadow).toContain(`${resolveColor("hsl(var(--error))")} 0px 0px 0px 4px`);
            }
        );
    });

    it("should use the error color for the border when only aria-invalid is passed", async () => {
        document.documentElement.classList.add("dark");
        await render(<Input label="Email" aria-invalid />);

        const input = document.querySelector('input[data-slot="input"]')!;
        expect(getComputedStyle(input).borderTopColor).toBe(resolveColor("hsl(var(--error))"));
    });
});
