import type { TipoLancamento } from "@/lib/types";

const SRC: Record<TipoLancamento, string> = {
  entrada: "/icons/entrada.webp",
  saida: "/icons/saida.webp",
  diario: "/icons/diario.webp",
  economia: "/icons/economia.webp",
  cartao: "/icons/cartao.webp",
};

export default function TipoIcon({ tipo, size = 16 }: { tipo: TipoLancamento; size?: number }) {
  return (
    <img
      src={SRC[tipo]}
      alt=""
      width={size}
      height={size}
      style={{ objectFit: "contain", flexShrink: 0 }}
    />
  );
}
