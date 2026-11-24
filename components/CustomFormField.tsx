
import {
    FormControl, FormField, FormItem,
       FormLabel, FormDescription, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Control, FieldValues, FieldPath } from "react-hook-form";
import { FormFieldType } from "@/components/forms/PatientForm";
import Image from "next/image";
import PhoneInput from "react-phone-number-input";
import { E164Number } from "libphonenumber-js/core";

interface CustomProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  fieldType: FormFieldType;
  name: FieldPath<TFieldValues>;
  label?: string;
  placeholder: string;
  iconSrc?: string;
  iconAlt?: string;
  disabled?: boolean;
  dateFormat?: string;
  showTimeSelect?: boolean;
  children?: React.ReactNode;
  renderSkeleton?: (field: any) => React.ReactNode;
}

const RenderField = ({ field, fieldType, placeholder, iconSrc, iconAlt }: { field: any; fieldType: FormFieldType; placeholder: string; iconSrc?: string; iconAlt?: string }) => {
  switch (fieldType) {
    case FormFieldType.INPUT:
        return (
            <div className="flex rounded-md border border-dark-500 bg-dark-400">
   {iconSrc && (
    <Image
        src={iconSrc}
        height={24}
        width={24}
        alt={iconAlt || "icon"}
        className="ml-2"    />
            
        )}
                <FormControl>
                    <Input
                        placeholder={placeholder}
                        {...field}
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
                 <RenderField field={field} fieldType={fieldType} placeholder={placeholder} iconSrc={iconSrc} iconAlt={iconAlt} />
                    <FormMessage className="shad-error" />
                </FormItem>
            )}
        />
    )
}
export default CustomFormField
