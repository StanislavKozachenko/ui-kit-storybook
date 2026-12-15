import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Input } from "./Input";

describe("Input Component", () => {
    it("should correctly render the provided label text", async () => {
        const screen = await render(<Input label="Username" />);

        const label = screen.getByText("Username");
        await expect.element(label).toBeInTheDocument();
    });

    it("should display error message and enter error state when errorText is passed", async () => {
        const screen = await render(<Input errorText="This field is required" />);

        const errorMsg = screen.getByText("This field is required");
        await expect.element(errorMsg).toBeInTheDocument();

        const input = screen.getByRole("textbox");
        await expect.element(input).toHaveAttribute("aria-invalid", "true");
    });

    it("should keep a provided id and link the label to it", async () => {
        const screen = await render(<Input id="email" label="Email" />);

        const label = screen.getByText("Email");
        const input = screen.getByRole("textbox");

        await expect.element(input).toHaveAttribute("id", "email");
        await expect.element(label).toHaveAttribute("for", "email");
    });

    it("should merge an external aria-describedby with the error id", async () => {
        const screen = await render(
            <Input id="email" label="Email" errorText="Required" aria-describedby="email-hint" />
        );

        const input = screen.getByRole("textbox");
        await expect.element(input).toHaveAttribute("aria-describedby", "email-hint email-error");

        const errorMsg = screen.getByText("Required");
        await expect.element(errorMsg).toHaveAttribute("id", "email-error");
    });

    it("should not cap its width with max-w-sm", async () => {
        await render(<Input label="Email" className="w-64" />);

        const input = document.querySelector('input[data-slot="input"]');
        expect(input).not.toBeNull();
        expect(input?.className).toContain("w-64");
        expect(input?.parentElement?.className).not.toContain("max-w-sm");
        expect(input?.parentElement?.className).toContain("w-full");
    });

    it("should support controlled usage", async () => {
        const onChange = vi.fn();
        const ControlledInput = () => {
            const [value, setValue] = React.useState("");
            return (
                <Input
                    label="Email"
                    value={value}
                    onChange={(event) => {
                        setValue(event.target.value);
                        onChange(event);
                    }}
                />
            );
        };

        const screen = await render(<ControlledInput />);
        const input = screen.getByRole("textbox");

        await input.fill("user@example.com");

        await expect.element(input).toHaveValue("user@example.com");
        expect(onChange).toHaveBeenCalled();
    });

    it("should forward ref to the input element", async () => {
        const ref = React.createRef<HTMLInputElement>();
        await render(<Input label="Email" ref={ref} />);

        expect(ref.current).toBeInstanceOf(HTMLInputElement);
    });

    it("should focus the input when its label is clicked", async () => {
        const screen = await render(<Input id="email" label="Email" />);

        await screen.getByText("Email").click();

        expect(document.activeElement).toBe(screen.getByRole("textbox").element());
    });
});