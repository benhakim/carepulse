"use client"

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import CustomFormField from "../CustomFormField";
import SubmitButton from "../SubmitButton";
import { useState } from "react";
import { RegisterFormValidation } from "@/lib/validation";
import { FormFieldType } from "./PatientForm";

import { GenderOptions } from "@/constants";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

const RegisterForm = ({ user }: { user: User }) => {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof RegisterFormValidation>>({
        resolver: zodResolver(RegisterFormValidation),
        defaultValues: {
            birthDate: undefined as any,
            gender: ""
        },
    })
    async function onSubmit({birthDate, gender}: z.infer<typeof RegisterFormValidation>) {
        setIsLoading(true);
        console.log("Registration data:", { birthDate, gender, userId: user?.$id });
        setIsLoading(false);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12 flex-1">
                <section className=" space-y-4">
                    <h1 className="header">Welcome 👋</h1>
                    <p className="text-dark-700">Let us know more about you.</p>
                </section>
                <section className=" space-y-6">
                    <div className="mb-9 space-y-1">
                     <h2 className="sub-header">
                       Personal Information
                     </h2>
                     </div>
                </section>
                <CustomFormField
                    fieldType={FormFieldType.DATE_PICKER}
                    control={form.control}
                    name="birthDate"
                    label="Date of Birth"
                />
                <CustomFormField
                    fieldType={FormFieldType.SKELETON}
                    control={form.control}
                    name="gender"
                    label="Gender"
                    renderSkeleton={(field) => (
                        <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex h-11 gap-6 xl:justify-between"
                        >
                            {GenderOptions.map((option) => (
                                <div key={option} className="radio-group">
                                    <RadioGroupItem id={option} value={option} />
                                    <label htmlFor={option} className="cursor-pointer">{option}</label>
                                </div>
                            ))}
                        </RadioGroup>
                    )}
                />
                <SubmitButton isLoading={isLoading}>
                    Get Started
                </SubmitButton>
            </form>
        </Form>
    )
}
export default RegisterForm