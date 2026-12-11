/**
 * Simulador interativo do ciclo de vida unidirecional da requisição (Seção 4).
 */

const ARCHITECTURE_STAGES = [
  {
    badge: 'Camada 01 / 05',
    title: 'HTTP & Routing (Fastify + Zod)',
    filePath: 'src/modules/alunos/alunos.routes.ts',
    summary:
      'Recebe a requisição HTTP, aplica rate limiting, valida o token JWT e o papel RBAC e rejeita payloads inválidos via Zod antes mesmo de acionar a lógica da aplicação.',
    guarantees: ['Zod Type Provider', 'Rate Limiting', 'JWT + RBAC Guard', 'OpenAPI Sync'],
    codeHtml: `<span class="tok-kw">export async function</span> <span class="tok-fn">alunosRoutes</span>(app: <span class="tok-type">FastifyTypedInstance</span>) {
  app.<span class="tok-fn">post</span>(<span class="tok-str">'/alunos'</span>, {
    preHandler: [<span class="tok-fn">authenticate</span>, <span class="tok-fn">authorize</span>([<span class="tok-str">'ADMIN'</span>, <span class="tok-str">'RECEPCAO'</span>])],
    schema: {
      tags: [<span class="tok-str">'Alunos'</span>],
      body: createAlunoBodySchema,
      response: { <span class="tok-num">201</span>: createAlunoResponseSchema }
    }
  }, <span class="tok-fn">alunoController.create</span>);
}`
  },
  {
    badge: 'Camada 02 / 05',
    title: 'Controllers & Presenters',
    filePath: 'src/modules/alunos/alunos.controller.ts',
    summary:
      'Extrai apenas os dados já validados do request, delega o caso de uso ao Service e usa o Presenter para sanitizar campos sensíveis antes de responder.',
    guarantees: ['Zero Regra de Negócio', 'Sanitização Presenter', 'Status HTTP Explícito'],
    codeHtml: `<span class="tok-kw">export class</span> <span class="tok-type">AlunoController</span> {
  <span class="tok-kw">constructor</span>(<span class="tok-kw">private readonly</span> service: <span class="tok-type">CreateAlunoService</span>) {}

  <span class="tok-fn">create</span> = <span class="tok-kw">async</span> (request: <span class="tok-type">FastifyRequest</span>&lt;{ Body: <span class="tok-type">CreateAlunoDTO</span> }&gt;, reply: <span class="tok-type">FastifyReply</span>) =&gt; {
    <span class="tok-kw">const</span> aluno = <span class="tok-kw">await</span> <span class="tok-kw">this</span>.service.<span class="tok-fn">execute</span>(request.body, request.user.sub);
    <span class="tok-kw">return</span> reply.<span class="tok-fn">status</span>(<span class="tok-num">201</span>).<span class="tok-fn">send</span>(<span class="tok-type">AlunoPresenter</span>.<span class="tok-fn">toHTTP</span>(aluno));
  };
}`
  },
  {
    badge: 'Camada 03 / 05',
    title: 'Service Layer (Domínio Puro)',
    filePath: 'src/modules/alunos/services/create-aluno.service.ts',
    summary:
      'Orquestra invariantes de negócio sem depender de HTTP. Aplica injeção de dependências, validação de idade/CPF, hashing seguro com bcrypt e registro assíncrono de auditoria.',
    guarantees: ['Injeção de Dependências', 'Invariantes de Domínio', 'AppError Semântico', 'Testável c/ Mocks'],
    codeHtml: `<span class="tok-kw">export class</span> <span class="tok-type">CreateAlunoService</span> {
  <span class="tok-kw">constructor</span>(<span class="tok-kw">private readonly</span> alunosRepo: <span class="tok-type">AlunosRepository</span>) {}

  <span class="tok-kw">async</span> <span class="tok-fn">execute</span>(input: <span class="tok-type">CreateAlunoDTO</span>, actorId: <span class="tok-type">string</span>) {
    <span class="tok-kw">const</span> exists = <span class="tok-kw">await</span> <span class="tok-kw">this</span>.alunosRepo.<span class="tok-fn">findByCpf</span>(input.cpf);
    <span class="tok-kw">if</span> (exists) <span class="tok-kw">throw new</span> <span class="tok-type">AppError</span>(<span class="tok-type">AlunoErrors</span>.CPF_ALREADY_EXISTS, <span class="tok-num">409</span>);

    <span class="tok-kw">const</span> passwordHash = <span class="tok-kw">await</span> bcrypt.<span class="tok-fn">hash</span>(input.tempPassword, <span class="tok-num">12</span>);
    <span class="tok-kw">return</span> <span class="tok-kw">this</span>.alunosRepo.<span class="tok-fn">createWithMatricula</span>({ ...input, passwordHash, actorId });
  }
}`
  },
  {
    badge: 'Camada 04 / 05',
    title: 'Repository Pattern',
    filePath: 'src/modules/alunos/alunos.repository.ts',
    summary:
      'Encapsula todas as consultas do Prisma ORM. Executa listagens paginadas concorrentes com Promise.all e garante atomicidade em múltiplas tabelas via prisma.$transaction.',
    guarantees: ['Isolamento do ORM', 'Paginação Promise.all', 'Transações ACID'],
    codeHtml: `<span class="tok-kw">async</span> <span class="tok-fn">findManyPaginated</span>(params: <span class="tok-type">PaginationQuery</span>) {
  <span class="tok-kw">const</span> where = <span class="tok-fn">buildAlunoFilters</span>(params);

  <span class="tok-kw">const</span> [items, total] = <span class="tok-kw">await</span> <span class="tok-type">Promise</span>.<span class="tok-fn">all</span>([
    prisma.aluno.<span class="tok-fn">findMany</span>({ where, skip: params.skip, take: params.limit }),
    prisma.aluno.<span class="tok-fn">count</span>({ where })
  ]);

  <span class="tok-kw">return</span> { items, meta: { total, page: params.page, limit: params.limit } };
}`
  },
  {
    badge: 'Camada 05 / 05',
    title: 'Persistência Relacional',
    filePath: 'prisma/schema.prisma',
    summary:
      'PostgreSQL assegura integridade referencial nativa, enums no nível do banco, índices de busca e regras explícitas de onDelete (Cascade/SetNull) junto à tabela imutável de auditoria.',
    guarantees: ['PostgreSQL Enums', 'Integridade Referencial', 'onDelete Seguro', 'Auditoria Imutável'],
    codeHtml: `<span class="tok-kw">model</span> <span class="tok-type">Aluno</span> {
  id           <span class="tok-type">String</span>   <span class="tok-prop">@id @default(uuid())</span>
  cpf          <span class="tok-type">String</span>   <span class="tok-prop">@unique</span>
  status       <span class="tok-type">StatusAluno</span> <span class="tok-prop">@default(ATIVO)</span>
  anamnese     <span class="tok-type">Anamnese?</span>
  matriculas   <span class="tok-type">Matricula[]</span>
  createdAt    <span class="tok-type">DateTime</span> <span class="tok-prop">@default(now())</span>
}`
  }
];

export function initArchitectureSimulator() {
  const container = document.getElementById('architecture-simulator');
  if (!container) return;

  const stepButtons = Array.from(container.querySelectorAll('.sim-step-btn'));
  const layerBadge = document.getElementById('sim-layer-badge');
  const stageTitle = document.getElementById('sim-stage-title');
  const filePath = document.getElementById('sim-file-path');
  const stageSummary = document.getElementById('sim-stage-summary');
  const guaranteesEl = document.getElementById('sim-guarantees');
  const codeSnippetEl = document.getElementById('sim-code-snippet');
  const progressLabel = document.getElementById('sim-progress-label');
  const prevBtn = document.getElementById('sim-prev-btn');
  const nextBtn = document.getElementById('sim-next-btn');

  let currentIndex = 0;

  const renderStage = (index) => {
    currentIndex = (index + ARCHITECTURE_STAGES.length) % ARCHITECTURE_STAGES.length;
    const stage = ARCHITECTURE_STAGES[currentIndex];

    stepButtons.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (layerBadge) layerBadge.textContent = stage.badge;
    if (stageTitle) stageTitle.textContent = stage.title;
    if (filePath) filePath.textContent = stage.filePath;
    if (stageSummary) stageSummary.textContent = stage.summary;
    if (progressLabel) progressLabel.textContent = `Etapa ${currentIndex + 1} de ${ARCHITECTURE_STAGES.length}`;

    if (guaranteesEl) {
      guaranteesEl.innerHTML = stage.guarantees
        .map((label) => `<span class="tag tag-emerald">${label}</span>`)
        .join('');
    }

    if (codeSnippetEl) {
      codeSnippetEl.innerHTML = stage.codeHtml;
    }
  };

  const transitionToStage = (index) => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
      renderStage(index);
      return;
    }

    document.startViewTransition(() => renderStage(index));
  };

  // Event Delegation nos botões das camadas
  const stepsContainer = container.querySelector('.sim-steps');
  if (stepsContainer) {
    stepsContainer.addEventListener('click', (event) => {
      const btn = event.target.closest('.sim-step-btn');
      if (!btn) return;
      const stepIndex = Number(btn.dataset.simStep);
      if (!Number.isNaN(stepIndex)) {
        transitionToStage(stepIndex);
      }
    });
  }

  prevBtn?.addEventListener('click', () => transitionToStage(currentIndex - 1));
  nextBtn?.addEventListener('click', () => transitionToStage(currentIndex + 1));

  renderStage(0);
}
