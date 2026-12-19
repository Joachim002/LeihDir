import type { ChangeEvent, ReactNode } from "react";

type Props = {
  id: string;
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
  value?: string;
  fehler?: string;
  hinweis?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

// Eingabefeld wie in den Frames „V3 · Anmeldung/Registrierung“: Beschriftung oben im Rahmen,
// Fehlermeldung als ganzer Satz direkt darunter.
export function KontoFeld({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  placeholder,
  defaultValue,
  value,
  fehler,
  hinweis,
  onChange,
}: Props) {
  const beschreibung = fehler ? `${id}-fehler` : hinweis ? `${id}-hinweis` : undefined;
  return (
    <div>
      <FeldRahmen fehler={Boolean(fehler)}>
        <label htmlFor={id} className="block text-klein font-semibold text-grau">
          {label}
        </label>
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          defaultValue={defaultValue}
          value={value}
          onChange={onChange}
          aria-invalid={fehler ? true : undefined}
          aria-describedby={beschreibung}
          inputMode={type === "email" ? "email" : undefined}
          autoCapitalize={type === "email" ? "none" : undefined}
          spellCheck={type === "text" ? undefined : false}
          className="mt-0.5 block w-full min-w-0 bg-transparent text-gross text-schrift placeholder:text-grau focus:outline-none lg:mt-2"
        />
      </FeldRahmen>
      <FeldMeldung id={id} fehler={fehler} hinweis={hinweis} />
    </div>
  );
}

export function FeldRahmen({ fehler, children }: { fehler: boolean; children: ReactNode }) {
  return (
    <div
      className={`rounded-feld border bg-weiss px-3.5 pt-2 pb-2.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gruen lg:min-h-[82px] lg:px-[15px] lg:pt-[7px] ${
        fehler ? "border-fehler" : "border-rand"
      }`}
    >
      {children}
    </div>
  );
}

export function FeldMeldung({ id, fehler, hinweis }: { id: string; fehler?: string; hinweis?: string }) {
  if (fehler) {
    return (
      <p id={`${id}-fehler`} className="mt-1.5 text-klein text-fehler">
        {fehler}
      </p>
    );
  }
  if (hinweis) {
    return (
      <p id={`${id}-hinweis`} className="mt-1.5 text-klein text-grau">
        {hinweis}
      </p>
    );
  }
  return null;
}

// Fehler, der das ganze Formular betrifft (z. B. falsches Passwort).
export function FormularFehler({ text }: { text?: string }) {
  return (
    <p role="alert" aria-live="assertive" className={text ? "mt-4 text-text font-medium text-fehler" : "sr-only"}>
      {text ?? ""}
    </p>
  );
}
