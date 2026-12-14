import Link from "next/link";

const UPDATED_AT = "14 de dezembro de 2026";

const SECTIONS: Array<[id: string, title: string]> = [
  ["sobre", "Sobre a plataforma"],
  ["dados", "De onde vêm os dados"],
  ["uso", "Uso da plataforma"],
  ["contas", "Contas e acesso"],
  ["privacidade", "Privacidade e proteção de dados"],
  ["cookies", "Cookies e armazenamento no navegador"],
  ["acessibilidade", "Acessibilidade"],
  ["compromissos", "Nossos compromissos"],
  ["alteracoes", "Alterações destes termos"],
];

export function TermsPage() {
  return (
    <div className="public-container inst-page">
      <header className="inst-heading">
        <span className="inst-eyebrow">Institucional</span>
        <h1>Termos e compromissos</h1>
        <p>
          As regras de uso do Compras Abertas e o que nos comprometemos a fazer por quem usa a plataforma. Ao navegar ou
          criar uma conta, você concorda com estes termos.
        </p>
        <small>Última atualização: {UPDATED_AT}</small>
      </header>

      <div className="inst-terms">
        <nav className="inst-toc" aria-label="Nesta página">
          <b>Nesta página</b>
          {SECTIONS.map(([id, title]) => (
            <a key={id} href={`#${id}`}>{title}</a>
          ))}
        </nav>

        <article className="inst-terms-body">
          <section id="sobre">
            <h2>1. Sobre a plataforma</h2>
            <p>
              O Compras Abertas reúne, em um só lugar, dados públicos de compras governamentais dos municípios do Ceará.
              O objetivo é facilitar a consulta para três públicos: o cidadão, que quer acompanhar como a sua cidade
              compra; a microempresa, que procura oportunidades de licitação; e o gestor público, que acompanha as compras
              da prefeitura.
            </p>
            <p>
              O Compras Abertas não é um canal oficial do governo e não substitui os portais oficiais de transparência e
              de contratações públicas.
            </p>
          </section>

          <section id="dados">
            <h2>2. De onde vêm os dados</h2>
            <p>As informações exibidas vêm de fontes públicas:</p>
            <ul>
              <li><b>PNCP</b> (Portal Nacional de Contratações Públicas): editais, contratações, contratos e planos de contratação.</li>
              <li><b>TCE-CE</b> (Tribunal de Contas do Estado do Ceará): licitações municipais, vencedores e valores.</li>
              <li><b>OpenCNPJ</b> (dados da Receita Federal): razão social, porte e cidade das empresas.</li>
              <li><b>IBGE</b>: lista e mapas dos municípios.</li>
            </ul>
            <p>
              Os dados são mostrados como foram publicados por essas fontes e podem ter atrasos, lacunas ou erros de
              origem. Valor homologado ou contratado não significa valor pago. As informações servem para consulta e não
              substituem os documentos oficiais: antes de participar de uma licitação, confira sempre o edital no portal
              oficial do órgão.
            </p>
          </section>

          <section id="uso">
            <h2>3. Uso da plataforma</h2>
            <p>Você pode consultar, compartilhar e citar as informações da plataforma, indicando a fonte. Não é permitido:</p>
            <ul>
              <li>usar a plataforma para fins ilegais ou para prejudicar terceiros;</li>
              <li>tentar acessar áreas, contas ou dados sem autorização;</li>
              <li>fazer coletas automatizadas em volume que prejudique o funcionamento do serviço;</li>
              <li>alterar os dados e apresentá-los como se fossem do Compras Abertas ou das fontes oficiais.</li>
            </ul>
            <p>
              A plataforma não presta assessoria jurídica e não garante habilitação, vitória ou contratação em nenhuma
              licitação. As decisões tomadas a partir dos dados são de responsabilidade de quem as toma.
            </p>
          </section>

          <section id="contas">
            <h2>4. Contas e acesso</h2>
            <p>
              A consulta aos dados públicos é aberta. As áreas da microempresa e do gestor público exigem conta. Ao se
              cadastrar, você se compromete a informar dados verdadeiros e a manter a sua senha em sigilo; a conta é
              pessoal e não deve ser compartilhada.
            </p>
            <p>
              O cadastro de microempresa passa pela análise da equipe, que confere os documentos enviados antes de
              liberar o acesso. Contas usadas em desacordo com estes termos podem ser suspensas.
            </p>
          </section>

          <section id="privacidade">
            <h2>5. Privacidade e proteção de dados</h2>
            <p>
              Tratamos dados pessoais de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Coletamos
              apenas o necessário para o funcionamento da conta:
            </p>
            <ul>
              <li><b>Gestor público:</b> nome, e-mail e senha (guardada de forma protegida, sem que a equipe consiga lê-la).</li>
              <li>
                <b>Microempresa:</b> nome e e-mail do responsável, senha, CNPJ, razão social e os documentos enviados para
                validação (cartão CNPJ, contrato social, comprovante de endereço e comprovante do sócio).
              </li>
            </ul>
            <p>
              Os dados informados são usados para criar e operar a conta e, no cadastro de empresa, receber e analisar os
              documentos enviados. As senhas são armazenadas como hash no sistema; a senha original não é gravada no banco.
              Os dados de empresas e de compras exibidos na plataforma são públicos e vêm das fontes citadas acima.
            </p>
            <p>
              Para processar cobranças e gerenciar assinaturas, a plataforma utiliza a Stripe e compartilha com ela os
              dados necessários para criar e gerenciar o cliente na plataforma de pagamentos, como nome e e-mail.
            </p>
            <p>
              O cadastro de empresa atual envia os documentos para armazenamento de arquivos e mantém no banco os dados
              da conta, da empresa e os caminhos e tipos dos arquivos. O acesso a documentos é feito por rotas protegidas.
            </p>
            <p>
              Você pode pedir acesso, correção ou exclusão dos seus dados pela <Link href="/contato">página de contato</Link>.
              Para informações sobre cookies de autenticação e dados guardados no navegador, consulte também a seção{" "}
              <a href="#cookies">Cookies e armazenamento no navegador</a>.
            </p>
          </section>

          <section id="cookies">
            <h2>6. Cookies, autenticação e armazenamento no navegador</h2>
            <p>
              A plataforma usa cookies necessários para manter a autenticação. O cookie de sessão contém o token de
              acesso e o cookie de atualização permite renovar a sessão. Eles são configurados como HttpOnly, portanto
              não ficam disponíveis para leitura pelo JavaScript da página. Em produção, também são configurados como
              Secure e usam SameSite=Lax.
            </p>
            <p>
              Na opção “Lembrar-me”, os cookies de sessão e atualização são persistentes: o token de acesso dura 15
              minutos e o de atualização, até 7 dias; a escolha também é mantida em um cookie pelo mesmo período. Sem essa
              opção, os cookies de autenticação são cookies de sessão do navegador, sem prazo persistente definido. Enquanto
              o painel está aberto, a aplicação tenta renovar o token de acesso antes de ele expirar, desde que o token de
              atualização continue válido. Ao sair, os cookies locais são apagados e a aplicação solicita ao servidor o
              encerramento da sessão; essa solicitação é feita em melhor esforço.
            </p>
            <p>
              Quando “Lembrar-me” está ativo, o e-mail informado no login também pode ser salvo neste navegador, em
              armazenamento local, para preencher o próximo acesso. A senha não é salva ali. Se a opção for desmarcada,
              o e-mail salvo só é removido após um login bem-sucedido; uma tentativa de login malsucedida não remove o
              e-mail anteriormente armazenado. Também é possível removê-lo limpando os dados do site no navegador.
            </p>
            <p>
              A plataforma também usa armazenamento local do navegador para preferências da empresa, como CNAEs,
              palavras-chave e município preferido, para estado visual do menu, e como cache local de itens salvos e dados de
              acompanhamento de licitações. Esses dados podem ser removidos ao limpar os dados do site no navegador; ao
              sair da conta, os dados locais e de sessão são limpos, preservando apenas o e-mail lembrado quando aplicável.
              Não foi identificado uso de armazenamento de sessão para preferências no frontend analisado.
            </p>
            <p>
              A plataforma não oferece atualmente um painel de preferências de cookies. A descrição acima se limita aos
              mecanismos identificados no código da aplicação.
            </p>
          </section>

          <section id="acessibilidade">
            <h2>7. Acessibilidade</h2>
            <p>
              Queremos que qualquer pessoa consiga usar a plataforma. Por isso seguimos boas práticas de acessibilidade
              digital: navegação pelo teclado, contraste adequado, textos alternativos em imagens e gráficos, linguagem
              simples e telas que se adaptam ao celular.
            </p>
            <p>
              Ainda podemos ter barreiras que não identificamos. Se encontrar alguma dificuldade, conte para a equipe pela{" "}
              <Link href="/contato">página de contato</Link>.
            </p>
          </section>

          <section id="compromissos">
            <h2>8. Nossos compromissos</h2>
            <ul>
              <li><b>Transparência:</b> indicar sempre a fonte de cada informação.</li>
              <li><b>Linguagem simples:</b> explicar os dados de compras públicas sem jargão.</li>
              <li><b>Imparcialidade:</b> não favorecer nenhuma empresa, órgão ou município.</li>
              <li><b>Segurança:</b> proteger as contas e os documentos enviados.</li>
              <li><b>Melhoria contínua:</b> corrigir erros apontados e evoluir a plataforma com quem a usa.</li>
            </ul>
          </section>

          <section id="alteracoes">
            <h2>9. Alterações destes termos</h2>
            <p>
              Estes termos podem ser atualizados para acompanhar mudanças na plataforma ou na legislação. A data da última
              atualização fica no topo da página. Em caso de dúvida, <Link href="/contato">fale com a equipe</Link>.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
