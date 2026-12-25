import type { FunctionalComponent, HTMLInputTypeAttribute, JSX } from "preact";

import { classNames } from "@/utils/classNames";

import { FormField, useFormField } from "./Field";

interface FormInputComponentProps {
  label: string;
  type?: HTMLInputTypeAttribute;
  name: string;
  disabled?: boolean;
  id: string;
  autoComplete?: string;
  class?: string;
}

export const FormInput: FunctionalComponent<FormInputComponentProps> = ({
  label,
  type = "text",
  name,
  id,
  disabled,
  autoComplete,
  class: classes = "",
}) => {
  const field = useFormField(name);
  if (!field) {
    return null;
  }

  const { formData, errors, handleFormChange, registerField, error } = field;

  return (
    <FormField label={label} id={id} error={error} class={classes}>
      <input
        {...({
          ref: (element: HTMLInputElement | null) => registerField(name, element),
          class: classNames("form-input", errors[name] && "error"),
          id,
          type,
          name,
          value: formData[name],
          onInput: handleFormChange,
          disabled,
          autoComplete,
          "aria-invalid": errors[name] ? "true" : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
        } as JSX.IntrinsicElements["input"])}
      />
    </FormField>
  );
};
