import type { Meta, StoryObj } from "@storybook/react";
import { expect as storyExpect, fn, userEvent, within } from "storybook/test";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
    title: "Components/Button",
    component: Button,
    tags: ["autodocs"],
    argTypes: {
        variant: {
            control: "select",
            options: ["default", "destructive", "outline", "secondary", "ghost", "link"],
        },
        size: {
            control: "select",
            options: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"],
        },
        disabled: { control: "boolean" },
        error: { control: "boolean" },
    },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
    args: {
        children: "Нажми меня",
        variant: "default",
    },
};

export const WithError: Story = {
    args: {
        children: "Действие заблокировано",
        error: true,
    },
};

export const Disabled: Story = {
    args: {
        children: "Недоступно",
        disabled: true,
    },
};

const PlusIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5v14M5 12h14" />
    </svg>
);

export const Icon: Story = {
    args: {
        size: "icon",
        "aria-label": "Добавить",
        children: <PlusIcon />,
    },
};

const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;

export const Variants: Story = {
    render: () => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {variants.map((variant) => (
                <Button key={variant} variant={variant}>
                    {variant}
                </Button>
            ))}
        </div>
    ),
};

const sizes = ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] as const;

export const Sizes: Story = {
    render: () => (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
            {sizes.map((size) => (
                <Button key={size} size={size} aria-label={size.startsWith("icon") ? size : undefined}>
                    {size.startsWith("icon") ? <PlusIcon /> : size}
                </Button>
            ))}
        </div>
    ),
};

export const Click: Story = {
    args: {
        children: "Нажми меня",
        onClick: fn(),
    },
    play: async ({ canvasElement, args }) => {
        const canvas = within(canvasElement);

        await userEvent.click(canvas.getByRole("button", { name: "Нажми меня" }));
        await storyExpect(args.onClick).toHaveBeenCalledOnce();
    },
};