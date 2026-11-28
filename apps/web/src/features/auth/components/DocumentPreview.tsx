import type { CSSProperties } from "react";

function Mark({ text, delay }: { text: string; delay: string }) {
  return (
    <mark
      className="doc-mark text-text-primary"
      style={{ "--mark-delay": delay } as CSSProperties}
    >
      {text}
    </mark>
  );
}

function Finding({ label, value }: { label: string; value: string }) {
  return (
    <p className="mt-2 flex items-center gap-2 font-sans text-xs font-medium text-text-secondary 2xl:mt-3 2xl:text-sm">
      <span className="size-2 shrink-0 rounded-sm bg-highlight 2xl:size-2.5" />
      <span>
        {label}: <span className="text-text-primary">{value}</span>
      </span>
    </p>
  );
}

export function DocumentPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-120 rounded-(--radius-container) bg-surface-white p-8 shadow-[0_24px_48px_-12px_rgb(14_23_38/0.4)] xl:p-10 2xl:max-w-160 2xl:p-14"
    >
      <p className="font-display text-xl font-semibold text-text-primary 2xl:text-3xl">
        Contrato de prestação de serviços
      </p>

      <div className="mt-6 space-y-6 font-display text-base leading-7 text-text-secondary 2xl:mt-8 2xl:space-y-8 2xl:text-xl 2xl:leading-9">
        <div>
          <p>
            A CONTRATADA executará os serviços descritos no Anexo&nbsp;I no
            prazo de <Mark text="30 dias corridos" delay="150ms" />, contados da
            assinatura deste instrumento.
          </p>
          <Finding label="Prazo" value="30 dias" />
        </div>

        <div>
          <p>
            Pelos serviços, a CONTRATANTE pagará o valor total de{" "}
            <Mark text={"R$\u00a012.400,00"} delay="350ms" />, em duas parcelas
            iguais.
          </p>
          <Finding label="Valor" value={"R$\u00a012.400,00"} />
        </div>

        <div>
          <p>
            O atraso no pagamento sujeitará a CONTRATANTE a{" "}
            <Mark text="multa de 2%" delay="550ms" /> sobre o valor devido.
          </p>
          <Finding label="Multa" value="2% sobre o valor devido" />
        </div>
      </div>
    </div>
  );
}
