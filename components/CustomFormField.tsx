import {
    FormControl, FormField, FormItem,
       FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control, FieldValues, FieldPath } from "react-hook-form";
import { FormFieldType } from "@/components/forms/PatientForm";
import Image from "next/image";
import PhoneInput from "react-phone-number-input";
import { E164Number } from "libphonenumber-js/core";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface CustomProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  fieldType: FormFieldType;
  name: FieldPath<TFieldValues>;
  label?: string;
  placeholder?: string;
  iconSrc?: string;
  iconAlt?: string;
  disabled?: boolean;
  dateFormat?: string;
  showTimeSelect?: boolean;
  children?: React.ReactNode;
  renderSkeleton?: (field: any) => React.ReactNode;
}

const RenderField = ({
  field,
  fieldType,
  iconSrc,
  iconAlt,
  placeholder,
  showTimeSelect,
  dateFormat,
  renderSkeleton,
}: {
  field: any;
} & Pick<
  CustomProps,
  "fieldType" | "iconSrc" | "iconAlt" | "placeholder" | "showTimeSelect" | "dateFormat" | "renderSkeleton"
>) => {
  switch (fieldType) {
    case FormFieldType.INPUT:
        return (
            <div className="flex items-center rounded-md border border-dark-500 bg-dark-400">
        {iconSrc && (
            <Image
                src={iconSrc}
                height={24}
                width={24}
                alt={iconAlt || "icon"}
                className="ml-2"
            />
        )}
                <FormControl>
                    <Input
                    placeholder={placeholder}
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    className="shad-input border-0"
                    />
                </FormControl>
            </div>
        )
    case FormFieldType.PHONE_INPUT:
        return (
            <FormControl>
               <PhoneInput
                    defaultCountry="US"
                    placeholder={placeholder}
                    international
                    withCountryCallingCode
                    value={field.value as E164Number | undefined}
                    onChange={field.onChange}
                    className="input-phone"
                />
            </FormControl>
        )
    case FormFieldType.DATE_PICKER:
        return (
            <div className="flex items-center rounded-md border border-dark-500 bg-dark-400">
            <Image
                src="/assets/icons/calendar.svg"
                height={24}
                width={24}
                alt="calendar"
                className="ml-2"
            />
            <FormControl>
                <DatePicker
                selected={field.value}
                onChange={(date: Date | null) => field.onChange(date)}
                placeholderText={placeholder}
                dateFormat={dateFormat ?? "MM/dd/yyyy"}
                showTimeSelect={showTimeSelect ?? false}
                timeInputLabel="Time:"
                className="shad-input border-0 w-full"
                wrapperClassName="date-picker"
                />
            </FormControl>
        </div>
        )
    case FormFieldType.SKELETON:
        return renderSkeleton ? renderSkeleton(field) : null;
    default:
        return null;
  }
}

const CustomFormField = <TFieldValues extends FieldValues = FieldValues>({
  control,
  fieldType,
  name,
  label,
  placeholder,
  iconSrc,
  iconAlt,
  showTimeSelect,
  dateFormat,
  renderSkeleton,
}: CustomProps<TFieldValues>) => {
    return (
        <FormField<TFieldValues, FieldPath<TFieldValues>>
            control={control}
            name={name}
            render={({ field}) => (
                <FormItem className="flex-1">
                 {fieldType !== FormFieldType.CHECKBOX && label && (

                         <FormLabel>{label}</FormLabel>
                 )}
                 <RenderField
                   field={field}
                   fieldType={fieldType}
                   placeholder={placeholder}
                   iconSrc={iconSrc}
                   iconAlt={iconAlt}
                   showTimeSelect={showTimeSelect}
                   dateFormat={dateFormat}
                   renderSkeleton={renderSkeleton}
                 />
                    <FormMessage className="shad-error" />
                </FormItem>
            )}
        />
    )
}
export default CustomFormField