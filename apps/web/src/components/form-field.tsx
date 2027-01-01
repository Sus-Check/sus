import { useId, type ComponentProps, type ReactNode } from 'react';
import { classNames } from './class-names';

const CONTROL_STYLE =
  'w-full border bg-paper px-3 py-2.5 text-base placeholder:text-soft';

interface FieldText {
  label: string;
  hint?: string;
  error?: string;
}

interface FieldFrameProps extends FieldText {
  id: string;
  children: ReactNode;
}

function FieldFrame({ id, label, hint, error, children }: FieldFrameProps) {
  return (
    <div data-print="text">
      <label htmlFor={id} className="label mb-2 block">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-message`} className="agate mt-1.5 text-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-message`} role="alert" className="agate mt-1.5 font-bold text-rust">
          {error}
        </p>
      )}
    </div>
  );
}

function useFieldProps({ hint, error }: FieldText) {
  const id = useId();

  return {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': hint || error ? `${id}-message` : undefined,
    className: classNames(CONTROL_STYLE, error ? 'border-rust border-2' : 'border-ink'),
  };
}

type TextFieldProps = FieldText & ComponentProps<'input'>;

export function TextField({ label, hint, error, className, ...props }: TextFieldProps) {
  const fieldProps = useFieldProps({ label, hint, error });

  return (
    <FieldFrame id={fieldProps.id} label={label} hint={hint} error={error}>
      <input
        {...fieldProps}
        {...props}
        className={classNames(fieldProps.className, className)}
      />
    </FieldFrame>
  );
}

type TextAreaFieldProps = FieldText & ComponentProps<'textarea'>;

export function TextAreaField({ label, hint, error, ...props }: TextAreaFieldProps) {
  const fieldProps = useFieldProps({ label, hint, error });

  return (
    <FieldFrame id={fieldProps.id} label={label} hint={hint} error={error}>
      <textarea rows={4} {...fieldProps} {...props} />
    </FieldFrame>
  );
}

interface Option {
  value: string;
  label: string;
}

type SelectFieldProps = FieldText & ComponentProps<'select'> & { options: Option[] };

export function SelectField({ label, hint, error, options, ...props }: SelectFieldProps) {
  const fieldProps = useFieldProps({ label, hint, error });

  return (
    <FieldFrame id={fieldProps.id} label={label} hint={hint} error={error}>
      <select {...fieldProps} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldFrame>
  );
}
