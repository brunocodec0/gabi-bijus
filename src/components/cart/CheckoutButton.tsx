"use client";

import { useCart } from "./CartContext";
import { describeSelection, effectivePrice } from "@/lib/types";
import { orderMessage, waLink } from "@/lib/whatsapp";

/**
 * "Finalizar pedido pelo WhatsApp" — monta a mensagem com os itens
 * disponíveis, o cupom aplicado e o frete escolhido (quando houver)
 * e abre o wa.me. O carrinho NÃO é limpo (a cliente pode voltar
 * pra ajustar o pedido durante a conversa).
 */
export function CheckoutButton({ className = "" }: { className?: string }) {
  const { items, whatsappNumber, cupom, desconto, frete, freteDisponivel } =
    useCart();
  const available = items.filter((i) => i.available);

  // Frete obrigatório: só libera o pedido depois de a cliente escolher o envio.
  const faltaFrete = freteDisponivel && !frete;

  const handleCheckout = () => {
    const origin = window.location.origin;
    const message = orderMessage(
      available.map((i) => ({
        // A escolha entra no nome da peça: sem isso a Gabi receberia
        // o pedido sem saber qual cor a cliente quis.
        name: describeSelection(i.selection)
          ? `${i.product.name} (${describeSelection(i.selection)})`
          : i.product.name,
        qty: i.qty,
        unitPrice: effectivePrice(i.product),
        url: `${origin}/produtos/${i.product.slug}`,
      })),
      {
        frete,
        cupom: cupom && desconto > 0 ? { code: cupom.code, desconto } : null,
      },
    );
    window.open(waLink(message, whatsappNumber), "_blank");
  };

  return (
    <div className={className}>
      {faltaFrete && available.length > 0 && (
        <p role="status" className="mb-2 text-center text-sm text-earth">
          Calcule o frete e escolha a forma de envio para finalizar. 💛
        </p>
      )}
      <button
        type="button"
        onClick={handleCheckout}
        disabled={available.length === 0 || faltaFrete}
        className="w-full rounded-full bg-primary px-7 py-4 font-semibold text-bg-light transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-40"
      >
        Finalizar pedido pelo WhatsApp
      </button>
    </div>
  );
}
