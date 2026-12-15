import { Button } from "@ui-sdk/react/button";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { PasswordInput, PasswordInputControl } from "@ui-sdk/react/password-input";

type LoginAction = (formData: FormData) => void | Promise<void>;

export function LoginForm({ action }: { action: LoginAction }) {
  return (
    <main className="page">
      <h1>Sign in</h1>
      <form action={action} aria-label="Sign in">
        <Field>
          <FieldLabel>Sign-in name</FieldLabel>
          <Input name="signInName" autoComplete="username" />
        </Field>
        <Field>
          <FieldLabel>Password</FieldLabel>
          <PasswordInput name="password" autoComplete="current-password">
            <PasswordInputControl />
          </PasswordInput>
        </Field>
        <Button type="submit">Sign in</Button>
      </form>
    </main>
  );
}
