"use client"

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import CustomFormField from "../CustomFormField";
import SubmitButton from "../SubmitButton";
import { useState } from "react";
import { UserFormValidation} from "@/lib/validation";
import { useRouter } from "next/navigation";
import { createUser } from "@/lib/actions/patient.actions";
import { FormFieldType } from "./PatientForm";

import { GenderOptions } from "@/constants";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

const RegisterForm = ({ user }: { user: User }) => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const form = useForm<z.infer<typeof UserFormValidation>>({
        resolver: zodResolver(UserFormValidation ),
        defaultValues: {
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            birthDate: undefined as any,
            gender: ""
        },
    })
    async function onSubmit({name, email, phone, birthDate, gender}: z.infer<typeof UserFormValidation>) {
        setIsLoading(true);
        console.log("Registration data:", { name, email, phone, birthDate, gender, userId: user?.$id });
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
                    fieldType={FormFieldType.INPUT}
                    control={form.control}
                    name="name"
                    label="Full Name"
                    placeholder="John Doe"
                    iconSrc="/assets/icons/user.svg"
                    iconAlt="user"
                />
              <div className="flex flex-col gap-6 xl:flex-row">
               <CustomFormField
                    fieldType={FormFieldType.INPUT}
                    control={form.control}
                    name="email"
                    label="Email Address"
                    placeholder="john.doe@example.com"
                    iconSrc="/assets/icons/email.svg"
                    iconAlt="email"
                />
                <CustomFormField
                    fieldType={FormFieldType.PHONE_INPUT}
                    control={form.control}
                    name="phone"
                    label="Phone Number"
                    placeholder="(123) 456-7890"
                    iconSrc="/assets/icons/phone.svg"
                    iconAlt="phone"
                />
              </div>

              <div className="flex flex-col gap-6 xl:flex-row">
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
              </div>

                <SubmitButton isLoading={isLoading}>
                    Get Started
                </SubmitButton>
            </form>
        </Form>
    )
}
export default RegisterForm