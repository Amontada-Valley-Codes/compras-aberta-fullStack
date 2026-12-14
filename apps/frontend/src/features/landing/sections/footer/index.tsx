import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { CONTACT_CHANNELS } from "@/features/institutional/contact-channels";
import { INSTITUTIONAL_DETAILS } from "@/features/institutional/institutional-details";

const institutionalValues = [
  INSTITUTIONAL_DETAILS.legalName,
  INSTITUTIONAL_DETAILS.cnpj,
  INSTITUTIONAL_DETAILS.address,
  CONTACT_CHANNELS.email,
  CONTACT_CHANNELS.whatsapp,
];
const hasInstitutionalDetails = institutionalValues.some(Boolean);

export function LandingFooter() {
  return (
    <footer className="public-footer" id="contato">
      <div
        className={`public-container footer-grid ${hasInstitutionalDetails ? "has-institutional-details" : ""}`}
        data-reveal="up"
      >
        <div className="footer-brand">
          <BrandLogo inverse />
          <p>
            Dados públicos mais claros para fortalecer microempresas e
            movimentar a economia local.
          </p>
        </div>
        <div>
          <b>Plataforma</b>
          <Link href="/#oportunidades">Licitações</Link>
          <Link href="/analise">Transparência</Link>
          <Link href="/analise">Municípios</Link>
        </div>
        <div>
          <b>Acessos</b>
          <Link href="/empresa">Área da empresa</Link>
          <Link href="/gestor">Área do gestor público</Link>
          <Link href="/contato">Contato</Link>
        </div>
        <div>
          <b>Dados públicos</b>
          <p>Consulte indicadores organizados a partir de fontes públicas.</p>
        </div>
        <div>
          <b>Institucional</b>
          <Link href="/termos">Termos e compromissos</Link>
          <Link href="/termos#privacidade">Privacidade e dados</Link>
          <Link href="/termos#acessibilidade">Acessibilidade</Link>
        </div>
        {hasInstitutionalDetails && (
          <div>
            <b>Dados institucionais</b>
            {INSTITUTIONAL_DETAILS.legalName && <p>Razão social: {INSTITUTIONAL_DETAILS.legalName}</p>}
            {INSTITUTIONAL_DETAILS.cnpj && <p>CNPJ: {INSTITUTIONAL_DETAILS.cnpj}</p>}
            {INSTITUTIONAL_DETAILS.address && <p>Endereço: {INSTITUTIONAL_DETAILS.address}</p>}
            {CONTACT_CHANNELS.email && (
              <a href={`mailto:${CONTACT_CHANNELS.email}`}>E-mail: {CONTACT_CHANNELS.email}</a>
            )}
            {CONTACT_CHANNELS.whatsapp && (
              <a href={`https://wa.me/${CONTACT_CHANNELS.whatsapp}`} target="_blank" rel="noreferrer">
                WhatsApp: {CONTACT_CHANNELS.whatsapp}
              </a>
            )}
          </div>
        )}
      </div>
      <div className="public-container footer-bottom">
        <span>© 2026 Compras Abertas</span>
        <span>Feito para fortalecer a economia local.</span>
      </div>
    </footer>
  );
}
