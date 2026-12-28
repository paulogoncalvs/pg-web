import type { ComponentChildren, FunctionalComponent } from "preact";

import { useContext } from "preact/hooks";

import { classNames } from "@/utils/classNames";

import { FormContext } from "./";

export const useFormField = (name: string) => {
  const context = useContext(FormContext);
  if (!context) {
    return null;
  }

  const { formData, errors, errorMessages, handleFormChange, registerField } = context;

  return {
    formData,
    errors,
    handleFormChange,
    registerField,
    error: errors[name] ? errorMessages[errors[name]] || errors[name] : undefined,
  };
};

interface FormFieldProps {
  label: string;
  id: string;
  error?: string;
  class?: string;
  children: ComponentChildren;
}

export const FormField: FunctionalComponent<FormFieldProps> = ({
  label,
  id,
  error,
  class: classes,
  children,
}) => (
  <div class={classNames(classes || "mt-3")}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && (
      <p class="form-error-message" role="alert" id={`${id}-error`}>
        {error}
      </p>
    )}
  </div>
);
