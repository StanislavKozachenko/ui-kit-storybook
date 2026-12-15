import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Button } from "./Button";

describe("Button Component", () => {
    it("should successfully render children text inside the button", async () => {
        const screen = await render(<Button>Click me</Button>);

        const button = screen.getByRole("button", { name: "Click me" });
        await expect.element(button).toBeInTheDocument();
    });

    it("should be disabled when the disabled prop is passed", async () => {
        const screen = await render(<Button disabled>Disabled Action</Button>);

        const button = screen.getByRole("button", { name: "Disabled Action" });
        await expect.element(button).toBeDisabled();
    });

    it("should render the destructive variant when error is passed", async () => {
        const screen = await render(<Button error>Error</Button>);

        const button = screen.getByRole("button", { name: "Error" });
        await expect.element(button).toHaveAttribute("data-variant", "destructive");
    });

    it("should render a link when asChild is passed", async () => {
        const screen = await render(
            <Button asChild>
                <a href="/docs">Docs</a>
            </Button>
        );

        const link = screen.getByRole("link", { name: "Docs" });
        await expect.element(link).toHaveAttribute("href", "/docs");
        await expect.element(link).toHaveAttribute("data-slot", "button");
        expect(link.element().tagName).toBe("A");
    });

    it("should forward ref to the button element", async () => {
        const ref = React.createRef<HTMLButtonElement>();
        await render(<Button ref={ref}>With ref</Button>);

        expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    });

    it("should call onClick when clicked", async () => {
        const onClick = vi.fn();
        const screen = await render(<Button onClick={onClick}>Click</Button>);

        await screen.getByRole("button", { name: "Click" }).click();
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("should not call onClick when disabled", async () => {
        const onClick = vi.fn();
        const screen = await render(
            <Button disabled onClick={onClick}>
                Disabled
            </Button>
        );

        (screen.getByRole("button", { name: "Disabled" }).element() as HTMLButtonElement).click();
        expect(onClick).not.toHaveBeenCalled();
    });
});