import type { FunctionalComponent } from "preact";

import { classNames } from "@/utils/classNames";

import { FormField, useFormField } from "./Field";

interface FormTextareaProps {
  label: string;
  name: string;
  disabled?: boolean;
  id: string;
  rows?: number;
  autoComplete?: string;
  class?: string;
}

export const FormTextarea: FunctionalComponent<FormTextareaProps> = ({
  label,
  name,
  id,
  disabled,
  rows = 4,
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
      <textarea
        ref={(element) => registerField(name, element)}
        class={classNames("form-input", errors[name] && "error")}
        id={id}
        name={name}
        rows={rows}
        value={formData[name]}
        onInput={handleFormChange}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={errors[name] ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
    </FormField>
  );
};
