import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { expect as storyExpect, userEvent, within } from "storybook/test";
import { Input } from "./Input";
import { Button } from "../Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const meta: Meta<typeof Input> = {
    title: "Components/Input",
    component: Input,
    tags: ["autodocs"],
    argTypes: {
        disabled: { control: "boolean" },
        placeholder: { control: "text" },
    },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
    args: {
        label: "Электронная почта",
        placeholder: "example@domain.com",
    },
};

export const WithError: Story = {
    args: {
        label: "Пароль",
        type: "password",
        placeholder: "••••••••",
        errorText: "Пароль должен содержать минимум 8 символов",
    },
};

const FormSchema = z.object({
    username: z
        .string()
        .min(3, "Имя пользователя должно быть не менее 3 символов")
        .max(20, "Слишком длинное имя"),
});

type FormValues = z.infer<typeof FormSchema>;

const ControlledForm = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<FormValues>({
        resolver: zodResolver(FormSchema),
        defaultValues: { username: "" },
    });
    const [result, setResult] = useState("");

    const onSubmit = (data: FormValues) => {
        setResult(`Форма успешно отправлена: ${data.username}`);
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: "24rem" }}
        >
            <Input
                label="Имя пользователя"
                placeholder="Введите никнейм"
                errorText={errors.username?.message}
                {...register("username")}
            />
            <Button type="submit">Отправить форму</Button>
            {result && <p role="status">{result}</p>}
        </form>
    );
};

export const InteractiveForm: Story = {
    render: () => <ControlledForm />,
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const input = canvas.getByLabelText("Имя пользователя");

        await userEvent.type(input, "ab");
        await userEvent.click(canvas.getByRole("button", { name: "Отправить форму" }));

        const error = await canvas.findByText("Имя пользователя должно быть не менее 3 символов");
        await storyExpect(error.textContent).toBe("Имя пользователя должно быть не менее 3 символов");

        await userEvent.clear(input);
        await userEvent.type(input, "alice");
        await userEvent.click(canvas.getByRole("button", { name: "Отправить форму" }));

        const status = await canvas.findByRole("status");
        await storyExpect(status.textContent).toBe("Форма успешно отправлена: alice");
    },
};