import { CardItem, Exercise, FAQItem, WorkoutRoutine } from '../types';

export const PERSONALIZED_COACHING_URL = 'https://personalfelipedias.com.br';

export const INTRO_VIDEO_URL =
  'https://www.canva.com/design/DAHZNUPpevg/SQT7by0KZ9IJ5lAIReP-mg/view?embed';

export const MASTER_LESSON_VIDEO_URL =
  'https://www.canva.com/design/DAHdWcqJ_A4/QWumSleWgKonjXDoxlsO9Q/view?embed';

export const APP_CARDS: CardItem[] = [
  {
    id: 1,
    slug: 'assista-primeiro',
    title: 'ASSISTA PRIMEIRO',
    subtitle: 'Antes de qualquer exercício, assista este conteúdo obrigatório.',
    badge: 'OBRIGATÓRIO',
    iconName: 'PlayCircle',
    categoryTag: 'Fundamentos'
  },
  {
    id: 2,
    slug: 'como-usar-o-guia',
    title: 'COMO USAR O GUIA',
    subtitle: 'Navegação rápida, aplicação nos treinos e instalação do App PWA no celular.',
    badge: 'GUIA PRÁTICO',
    iconName: 'Smartphone',
    categoryTag: 'Navegação'
  },
  {
    id: 3,
    slug: 'aprenda-a-pensar',
    title: 'APRENDA A PENSAR',
    subtitle: 'Autonomia total para interpretar qualquer treino e dominar a dor.',
    badge: 'MINDSET',
    iconName: 'Brain',
    categoryTag: 'Estratégia'
  },
  {
    id: 4,
    slug: 'padroes-de-movimento',
    title: 'PADRÕES DE MOVIMENTO',
    subtitle: 'Categorias de exercícios, biomecânica protegida, erros comuns e progressões.',
    badge: 'EXERCÍCIOS',
    iconName: 'Activity',
    categoryTag: 'Biblioteca'
  },
  {
    id: 5,
    slug: 'exercicios-proibidos',
    title: 'EXERCÍCIOS CONTRAINDICADOS',
    subtitle: '',
    badge: 'ALERTA',
    iconName: 'AlertTriangle',
    categoryTag: 'Cuidado'
  },
  {
    id: 6,
    slug: 'exercicios-secretos',
    title: 'EXERCÍCIOS QUE TRANSFORMAM',
    subtitle: 'Movimentos essenciais que desenvolvem estabilidade, controle e blindagem.',
    badge: 'TRANSFORMAÇÃO',
    iconName: 'ShieldCheck',
    categoryTag: 'Blindagem'
  },
  {
    id: 7,
    slug: 'progressao-protegida',
    title: 'PROGRESSÃO PROTEGIDA',
    subtitle: 'A regra de ouro para progredir carga, amplitude, volume, frequência e velocidade.',
    badge: 'MÉTODO',
    iconName: 'TrendingUp',
    categoryTag: 'Regras'
  },
  {
    id: 8,
    slug: 'assistente-do-joelho',
    title: 'ASSISTENTE DO JOELHO',
    subtitle: 'Mapa de decisão interativo em segundos para usar direto na academia durante o treino.',
    badge: 'INTERATIVO',
    iconName: 'Compass',
    categoryTag: 'Ferramenta'
  },
  {
    id: 9,
    slug: 'checklist-pre-treino',
    title: 'CHECKLIST PRÉ-TREINO',
    subtitle: 'Avaliação rápida de 30 segundos antes de iniciar o treino do dia.',
    badge: 'DIÁRIO',
    iconName: 'CheckSquare',
    categoryTag: 'Rotina'
  },
  {
    id: 10,
    slug: 'perguntas-frequentes',
    title: 'PERGUNTAS FREQUENTES',
    subtitle: 'Respostas diretas para as dúvidas mais comuns sobre joelho e musculação.',
    badge: 'FAQ',
    iconName: 'HelpCircle',
    categoryTag: 'Dúvidas'
  },
  {
    id: 11,
    slug: 'sugestao-de-treino',
    title: 'SUGESTÃO DE TREINO',
    subtitle: 'Sugestão prática de treinos apenas de membros inferiores (Treinos A, B e C).',
    badge: 'TREINOS',
    iconName: 'Dumbbell',
    categoryTag: 'Membros Inferiores'
  }
];

export const EXERCISES_DATABASE: Exercise[] = [
  // Flexão de Quadril + Joelho (Ordem Alfabética)
  {
    id: 'afundo',
    name: 'Afundo Estático / Passada',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Exercício unilateral fundamental para corrigir assimetrias de força e controle de estabilidade entre os joelhos.',
    commonErrors: [
      'Passada muito curta fazendo o joelho da frente avançar excessivamente sem peso no calcanhar',
      'Desestabilizar a bacia para os lados (falta de ativação do glúteo médio)'
    ],
    application: 'Mantenha o peso distribuído principalmente na perna da frente (80% no calcanhar/meio do pé). O joelho de trás desce em direção ao chão.',
    protectedProgression: 'Comece com o afundo estático sem carga adicional antes de evoluir para passadas caminhando.',
    videoUrl: 'https://www.canva.com/design/DAHc-6urpFw/WsAxyktMmVtAJMMn6CkEcA/view?embed'
  },
  {
    id: 'bulgaro',
    name: 'Agachamento Búlgaro (Split Squat Elevado)',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Um dos exercícios mais eficientes do mundo para membros inferiores. Alto recrutamento muscular com menor carga absoluta necessária.',
    commonErrors: [
      'Apoio do pé traseiro em banco alto demais provocando hiperextensão da virilha/quadril',
      'Balançar o joelho da frente lateralmente'
    ],
    application: 'Apoie apenas a ponta ou peito do pé traseiro em uma superfície estável de 30-40cm. Incline o tronco levemente para a frente para engajar o glúteo.',
    protectedProgression: 'Use peso corporal primeiro. Ao dominar a estabilidade de joelho, adicione halteres mantendo a execução impecável.',
    videoUrl: 'https://www.canva.com/design/DAHc-xuBm80/hPsWcoIg7i0kxy1LwA5oxg/view?embed'
  },
  {
    id: 'agachamento-halteres',
    name: 'Agachamento com Halteres',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Variação prática com halteres ao lado do corpo, distribuindo a carga entre quadril, joelho e tornozelo com conforto postural.',
    commonErrors: [
      'Valgo dinâmico (deixar os joelhos desabarem para dentro ao subir)',
      'Acelerar demais a descida sem controle da rotação de joelho',
      'Descolar os calcanhares do chão concentrando pressão excessiva na patela'
    ],
    application: 'Afaste os pés na largura dos ombros com leve rotação externa (15° a 30°). Segure os halteres ao lado do corpo, empurre o chão e mantenha o peito aberto.',
    protectedProgression: 'Inicie com cargas leves mantendo amplitude confortável (até 90° de flexão). Só aumente profundidade ou carga se o joelho permanecer sem dor nas 24h seguintes.',
    videoUrl: 'https://www.canva.com/design/DAHc-xtylGE/tSzOXFApjymcrKA5MgCuhA/view?embed'
  },
  {
    id: 'agachamento-livre',
    name: 'Agachamento Livre',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'O agachamento livre é a base fundamental para força e controle articular dos membros inferiores, distribuindo a carga entre quadril, joelho e tornozelo.',
    commonErrors: [
      'Valgo dinâmico (deixar os joelhos desabarem para dentro ao subir)',
      'Acelerar demais a descida sem controle do movimento',
      'Descolar os calcanhares do chão concentrando pressão excessiva na patela'
    ],
    application: 'Afaste os pés na largura dos ombros com leve rotação externa (15° a 30°). Empurre o chão por igual com os pés e mantenha o tronco firme.',
    protectedProgression: 'Mantenha amplitude confortável e controle na descida. Só aumente a profundidade ou carga se o joelho permanecer sem dor nas 24h seguintes.',
    videoUrl: 'https://www.canva.com/design/DAHdV5iwaQs/ywWmNu4rR3MwbMqSS4d15Q/view?embed'
  },
  {
    id: 'smith',
    name: 'Agachamento no Smith',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Barra guiada que reduz exigência de equilíbrio tridimensional, ideal para ajustes finos de postura.',
    commonErrors: [
      'Colocar os pés longe demais à frente parecendo uma cadeira virtual',
      'Travar totalmente os joelhos em hiperextensão ao finalizar a subida'
    ],
    application: 'Mantenha os pés ligeiramente à frente do eixo da barra para permitir boa flexão de quadril sem projeção excessiva da tíbia.',
    protectedProgression: 'Evite travamento articular no topo. Foque em contração constante do quadríceps e glúteos.',
    videoUrl: 'https://www.canva.com/design/DAHc--0t99Y/BfCaPDmVN8WBpvAxTnKTmQ/view?embed'
  },
  {
    id: 'sumo-barra',
    name: 'Agachamento Sumô com Barra',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Variação com barra em base ampla que recruta fortemente adutores e glúteos, permitindo manter o tronco mais ereto e menor estresse anterior no joelho.',
    commonErrors: [
      'Não alinhar joelhos na mesma direção das pontas dos pés',
      'Arredondar a lombar ao descer com a barra'
    ],
    application: 'Base afastada com pés apontados para fora (~45°). Empurre os joelhos para fora acompanhando a linha dos pés durante toda a descida e subida.',
    protectedProgression: 'Ajuste a carga de forma gradual preservando o alinhamento pélvico e sem dor patelar.',
    videoUrl: 'https://www.canva.com/design/DAHdV1T5qmk/xLFY-8ywgaXVUuwiml0QsQ/view?embed'
  },
  {
    id: 'sumo',
    name: 'Agachamento Sumô com Halter / Kettlebell',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Base mais ampla que recruta adutores e glúteo máximo, reduzindo a tensão direta no tendão patelar.',
    commonErrors: [
      'Não girar os pés e joelhos para fora na mesma linha de 45°',
      'Inclinar excessivamente o tronco para a frente'
    ],
    application: 'Base bem afastada, joelhos obrigatoriamente apontando para a direção dos dedos dos pés. Ativação forte dos glúteos.',
    protectedProgression: 'Excelente variação para quem sente desconforto no agachamento convencional.',
    videoUrl: 'https://www.canva.com/design/DAHc-3bhCys/mXO3kE-EgEVn2q3t0OLUlA/view?embed'
  },
  {
    id: 'agachamento-taca',
    name: 'Agachamento Taça (Goblet)',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'O agachamento taça favorece o alinhamento do tronco pela carga frontal, sendo excelente para aprender o padrão de agachar sem sobrecarregar os joelhos.',
    commonErrors: [
      'Valgo dinâmico (deixar os joelhos desabarem para dentro ao subir)',
      'Acelerar demais a descida sem controle do movimento',
      'Descolar os calcanhares do chão concentrando pressão excessiva na patela'
    ],
    application: 'Segure um halter ou kettlebell junto ao peito, afaste os pés na largura dos ombros com leve rotação externa (15° a 30°) e desça com o tronco firme.',
    protectedProgression: 'Mantenha amplitude confortável (até 90° de flexão) e cadência controlada. Só aumente profundidade se o joelho permanecer sem dor nas 24h seguintes.',
    videoUrl: 'https://www.canva.com/design/DAHc-6CHA3o/g6fgpYZZHoncUlXjXBmqZQ/view?embed'
  },
  {
    id: 'extensora',
    name: 'Cadeira Extensora',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Isolamento direto do quadríceps. Pode ser uma ferramenta fantástica ou uma vilã se usada com excesso de carga e sem ajuste de apoio.',
    commonErrors: [
      'Ajustar o rolo muito alto na canela ou utilizar impactos bruscos no final da extensão',
      'Usar cargas excessivas que fazem o quadril descolar do banco'
    ],
    application: 'Ajuste o eixo de rotação da máquina exatamente alinhado com o eixo lateral do seu joelho. Encoste completamente as costas no apoio.',
    protectedProgression: 'Trabalhe com cadência controlada (2s para subir, 3s para descer). Se houver desconforto fêmoro-patelar, evite a extensão total final (últimos 15° de travamento) ou use isometria a 45°.',
    videoUrl: 'https://www.canva.com/design/DAHc--IO0FQ/NyFI0TZJ3BO96Q49839AEg/view?embed'
  },
  {
    id: 'cadeira-flexora',
    name: 'Cadeira Flexora',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Fortalecimento isolado dos isquiotibiais na máquina sentada, essencial para proteger e equilibrar as forças posteriores no joelho.',
    commonErrors: [
      'Descolar o quadril do banco durante a flexão dos joelhos',
      'Soltar o peso bruscamente na volta sem controle excêntrico'
    ],
    application: 'Alinhe o eixo do aparelho ao eixo lateral do joelho, ajuste o apoio acima dos tornozelos e execute a flexão com retorno lento.',
    protectedProgression: 'Controle 3 segundos na fase de retorno e evite cargas que causem desconforto na região posterior do joelho.',
    videoUrl: 'https://www.canva.com/design/DAHdVwUh-Rk/q6bNliYShcvyvigiIHyNtw/view?embed'
  },
  {
    id: 'hack',
    name: 'Hack Inverso',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Realizado de frente para o aparelho, neste movimento a coluna fica fora do apoio, o que necessita forte controle do core para estabilizar o tronco enquanto recruta quadríceps e glúteos.',
    commonErrors: [
      'Perder a estabilidade da coluna e do tronco por falta de ativação do core (coluna fora do apoio)',
      'Posicionar os pés muito próximos à base, gerando cisalhamento patelar alto'
    ],
    application: 'Posicione o corpo de frente para o apoio mantendo a coluna fora do apoio, ative firmemente o core durante toda a execução e alinhe os joelhos com o 2º e 3º dedos do pé.',
    protectedProgression: 'Priorize o controle do core e a estabilidade da coluna antes de elevar a carga. Limite a descida onde a articulação não reclame com tempo controlado (3 segundos na descida).',
    videoUrl: 'https://www.canva.com/design/DAHc-02-8xc/ZTY7mQkuFDBdi2Jl8xnPgQ/view?embed'
  },
  {
    id: 'leg-press',
    name: 'Leg Press 45°',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Excelente para construir força de quadríceps com segurança, eliminando a carga axial na coluna vertebral.',
    commonErrors: [
      'Retirar o sacro da estofagem na parte inferior (retroversão pélvica)',
      'Extensão completa violenta ("estalar") do joelho na fase final da empurrada'
    ],
    application: 'Afaste os pés no meio do carrinho. Mantenha os joelhos apontando na direção das pontas dos pés durante toda a amplitude.',
    protectedProgression: 'Defina travas de segurança adequadas no aparelho. Não busque a amplitude máxima sacrificando o alinhamento patelar.',
    videoUrl: 'https://www.canva.com/design/DAHc-6GbbY8/xOSTy9eVhC8Zps_6y28Tmg/view?embed'
  },
  {
    id: 'levantamento-terra',
    name: 'Levantamento Terra',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Exercício multiarticular completo que integra força de quadril, posteriores, glúteos e estabilização segura dos joelhos.',
    commonErrors: [
      'Afastar a barra do corpo sobrecarregando a lombar',
      'Dobrar excessivamente os joelhos projetando as canelas para a frente na saída'
    ],
    application: 'Mantenha a barra rente às canelas e coxas, peito aberto e empurre o chão com os pés mantendo a coluna neutra.',
    protectedProgression: 'Priorize técnica perfeita e controle na descida antes de progredir a carga.',
    videoUrl: 'https://www.canva.com/design/DAHdV7R8VIs/s7hWfWlyuHuGSUSYcheNFQ/view?embed'
  },
  {
    id: 'avanco',
    name: 'Passadas (Avanço / Passada Dinâmica)',
    category: 'flexao',
    categoryLabel: 'Flexão de Quadril + Joelho',
    description: 'Trabalha a desaceleração do corpo em movimento, exigindo alta estabilidade proprioceptiva da patela.',
    commonErrors: [
      'Dar passos muito curtos causando impacto direto no joelho da frente'
    ],
    application: 'Passada firme, aterrissando primeiro com o calcanhar e absorvendo o impacto suavemente com o quadril.',
    protectedProgression: 'Faça primeiro o afundo estático antes de avançar para a passada caminhando.',
    videoUrl: 'https://www.canva.com/design/DAHdV2Rpb5Q/z1QljjhP3sh0kP80LVogbw/view?embed'
  },

  // Dominantes de Quadril (Ordem Alfabética)
  {
    id: 'cadeira-abdutora',
    name: 'Cadeira Abdutora',
    category: 'dominantes_quadril',
    categoryLabel: 'Dominantes de Quadril',
    description: 'Fortalecimento direto dos glúteos médio e mínimo. Os glúteos são os grandes estabilizadores dos joelhos e evitam o valgo dinâmico.',
    commonErrors: [
      'Balançar o tronco para frente compensando com os flexores do quadril',
      'Soltar a carga na volta de forma descontrolada'
    ],
    application: 'Sente-se com as costas bem apoiadas, abra as pernas de forma firme e controle o retorno.',
    protectedProgression: 'Adicione 2 segundos de pausa isométrica no ponto de abertura máxima.',
    videoUrl: 'https://www.canva.com/design/DAHc-xB5GOA/NtRkyJk3jdxurfA391UZGQ/view?embed'
  },
  {
    id: 'hip-thrust',
    name: 'Elevação de Quadril / Pélvica (Hip Thrust)',
    category: 'dominantes_quadril',
    categoryLabel: 'Dominantes de Quadril',
    description: 'Ativação máxima do glúteo máximo sem qualquer estresse de compressão no tendão patelar.',
    commonErrors: [
      'Colocar os pés longe demais (sente só posterior) ou perto demais (pressiona a frente do joelho)',
      'Hiperextender a coluna no topo em vez de bascular a pelve'
    ],
    application: 'No topo do movimento, a canela deve ficar exatamente na vertical (90° em relação ao chão). Empurre com o calcanhar.',
    protectedProgression: 'Aumente o tempo de pausa isométrica no topo de 2 segundos para máxima segurança e hipertrofia do glúteo.',
    videoUrl: 'https://www.canva.com/design/DAHdWHpCrGI/qssmv3_uILgqtuQ7gIAVgw/view?embed'
  },
  {
    id: 'ponte-gluteo',
    name: 'Ponte de Glúteo no Solo',
    category: 'dominantes_quadril',
    categoryLabel: 'Dominantes de Quadril',
    description: 'Excelente exercício de base para ativação e estabilidade pré-treino ou reabilitação.',
    commonErrors: [
      'Subir empurrando pelas pontas dos pés'
    ],
    application: 'Deitado de costas, joelhos dobrados a 90°, empurre o chão com os calcanhares e contraia os glúteos fortemente no topo.',
    protectedProgression: 'Progrida para ponte unilateral para testar e alinhar a força de cada glúteo.',
    videoUrl: 'https://www.canva.com/design/DAHdWLGFEZs/qxjieoccly-RE7l8iOslOA/view?embed'
  },
  {
    id: 'stiff',
    name: 'Stiff com Halteres ou Barra',
    category: 'dominantes_quadril',
    categoryLabel: 'Dominantes de Quadril',
    description: 'Foco nos isquiotibiais e glúteo máximo. Fortalecer a cadeia posterior é o segredo para equilibrar as forças no joelho. (ATENÇÃO IMPORTANTE: Pessoas que passaram por cirurgia de ligamento cruzado [LCA] com enxerto retirado do tendão femoral/isquiotibiais podem sentir dor atrás da coxa se a cirurgia for recente. Muita atenção neste exercício nestes casos).',
    commonErrors: [
      'Dobrar demais os joelhos transformando o Stiff em um agachamento mal feito',
      'Arredondar a coluna lombar ao descer a carga'
    ],
    application: 'Mantenha os joelhos levemente destravados (semi-flexionados em ângulo fixo) e empurre o quadril para trás. Se tiver cirurgia recente de LCA com enxerto femoral, reduza o alongamento excêntrico.',
    protectedProgression: 'Trabalhe com amplitude controlada. Pós-cirúrgicos recentes de LCA devem moderar a profundidade para evitar sobrecarregar o enxerto posterior.',
    videoUrl: 'https://www.canva.com/design/DAHc-4jkJUY/nKuT5DjKINggopdSimO5kg/view?embed'
  },

  // Estabilidade & Controle
  {
    id: 'apoio-unilateral',
    name: 'Apoio Unilateral Ativo em Superfície Rígida',
    category: 'estabilidade',
    categoryLabel: 'Estabilidade & Controle Motor',
    description: 'Treino de propriocepção básica que ensina o tornozelo e quadril a alinharem o joelho automaticamente.',
    commonErrors: [
      'Deixar o joelho travar em hiperextensão ao ficar em um pé só'
    ],
    application: 'Fique em um pé só, micro-destrave o joelho (15° de flexão), ative o abdômen e segure a posição por 30 segundos com estabilidade.',
    protectedProgression: 'Aumente a dificuldade fechando os olhos por 15 segundos ou movimentando a outra perna no ar.',
    videoUrl: 'https://www.canva.com/design/DAHdpS7a3tk/glGsogWr5hCtI8NRGkQ3vg/watch?embed'
  },
  {
    id: 'transferencia-peso',
    name: 'Transferência de Peso Lateral Protegida',
    category: 'estabilidade',
    categoryLabel: 'Estabilidade & Controle Motor',
    description: 'Desenvolve controle no plano frontal, prevenindo colapsos em valgo dinâmico.',
    commonErrors: [
      'Rotação interna do joelho durante a mudança de peso'
    ],
    application: 'Pés afastados, transfira o peso suavemente para um lado dobrando ligeiramente o joelho e empurrando o quadril para trás.',
    protectedProgression: 'Adicione miniband acima dos joelhos para estimular a abdução do glúteo médio.',
    videoUrl: 'https://www.canva.com/design/DAHdpQG-b-A/F3PV4lTlfDUU5JIR6z_fhA/watch?embed'
  }
];

export const FORBIDDEN_EXERCISES: Exercise[] = [
  {
    id: 'flexao-nordica',
    name: 'Flexão Nórdica',
    category: 'dominantes_quadril',
    categoryLabel: 'Exercício de Altíssimo Cisalhamento',
    isForbidden: true,
    description: 'A flexão nórdica gera uma carga excêntrica colossal na articulação do joelho e alta compressão sobre a patela.',
    commonErrors: [
      'Tentar realizar sem força de base prévia',
      'Despencar o corpo sem controle excêntrico'
    ],
    application: 'Exige alto controle neuromuscular.',
    protectedProgression: 'Não recomendada para quem está em fase de dor ou processo inflamatório no joelho.',
    whenToAvoid: 'Sempre que houver dor patelar, dor posterior do joelho ou sensibilidade após os treinos.',
    whenToUse: 'Apenas para atletas avançados sem qualquer histórico de dor patelofemoral nos últimos 6 meses.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHX52HCJrs/6kutZvZnivCHGWEYJgmMzw/view?embed'
  },
  {
    id: 'sissy-squat',
    name: 'Sissy Squat',
    category: 'flexao',
    categoryLabel: 'Exercício de Altíssima Pressão Fêmoro-Patelar',
    isForbidden: true,
    description: 'O Sissy Squat projeta os joelhos excessivamente à frente enquanto o tronco se inclina para trás, gerando uma pressão de compressão patelar extrema.',
    commonErrors: [
      'Executar com peso adicional sem preparo articular',
      'Fazer até a máxima amplitude sem controle de força'
    ],
    application: 'Coloca o tendão patelar sob máxima tensão mecânica.',
    protectedProgression: 'Evite se seu objetivo é treinar sem dor.',
    whenToAvoid: 'Pessoas com condromalacia patelar (graus 1 a 4), tendinopatia patelar ou dor ao dobrar o joelho.',
    whenToUse: 'Evite se seu objetivo é treinar sem dor.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHX56qmeBs/PFmn1xSRh6KKW683hJPsjQ/view?embed'
  },
  {
    id: 'flexao-nordica-reversa',
    name: 'Nórdica Reversa',
    category: 'extensao_joelho',
    categoryLabel: 'Sobrecarga Exagerada em Tensão',
    isForbidden: true,
    description: 'A flexão nórdica reversa projeta o tronco para trás sustentando todo o peso do corpo sobre o quadríceps e o tendão patelar em ângulo desfavorável.',
    commonErrors: [
      'Executar com o tronco hiperextendido sem controle de abdômen',
      'Descer sem força suficiente no quadríceps'
    ],
    application: 'Coloca o tendão patelar e o quadríceps sob extrema tensão mecânica excêntrica.',
    protectedProgression: 'Evite se houver qualquer histórico de dor patelofemoral ou tendinopatia.',
    whenToAvoid: 'Presença de condromalácia, tendinite patelar ou dor ao ajoelhar.',
    whenToUse: 'Nunca recomendado durante crise ou dor ativa no joelho.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHX5_jrOF4/w-dUc3WGt_4lF56gcAuu4A/view?embed'
  },
  {
    id: 'isometria-parede-sobrecarga',
    name: 'Isometria na Parede',
    category: 'estabilidade',
    categoryLabel: 'Alta Sobrecarga Patelar',
    isForbidden: true,
    description: 'Sustentar o agachamento isométrico na parede (Wall Sit) em ângulos profundos gera enorme sobrecarga e compressão fêmoro-patelar na cartilagem da patela.',
    commonErrors: [
      'Permanecer na Posição com dor patelar ativa',
      'Agachar até 90° de flexão com dor anterior de joelho'
    ],
    application: 'A força de reação da articulação fêmoro-patelar cresce drasticamente conforme o ângulo aumenta.',
    protectedProgression: 'Evite sustentações prolongadas se sentir fisgada ou dor na frente do joelho.',
    whenToAvoid: 'Dor fêmoro-patelar ativa, condromalácia patelar ou desgaste articular.',
    whenToUse: 'Substitua por exercícios dinâmicos protegidos de amplitude moderada.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHX5xcmX2k/YpxCkezFoZlCv866T2nLKQ/view?embed'
  }
];

export const SECRET_EXERCISES: Exercise[] = [
  {
    id: 'single-leg-isometric',
    name: 'Single Leg Balance com Mini-Flexão Isométrica',
    category: 'estabilidade',
    categoryLabel: 'Ativação & Proteção Fêmoro-Patelar',
    isSecret: true,
    description: 'Manter a sustentação em um pé só com 20° de flexão ativa os estabilizadores profundos do joelho sem atrito articular.',
    commonErrors: ['Travar o joelho totalmente retilínio'],
    application: 'Realize 3 séries de 30 segundos em cada perna antes do treino pesado de pernas.',
    protectedProgression: 'Adicione leves toques da outra perna à frente, ao lado e atrás (star excursion test).',
    whenToUse: 'No aquecimento de todo treino de inferiores.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHdpS7a3tk/glGsogWr5hCtI8NRGkQ3vg/watch?embed'
  },
  {
    id: 'transferencia-peso-guiada',
    name: 'Transferência de Peso Lateral em Base Ampla (Side Shift)',
    category: 'estabilidade',
    categoryLabel: 'Controle de Valgo Dinâmico',
    isSecret: true,
    description: 'Ensina o joelho a acompanhar a projeção da bacia sem colapsar para dentro.',
    commonErrors: ['Deixar o joelho ultrapassar os pés para dentro'],
    application: 'Mantenha a planta do pé firme e desloque a bacia lateralmente sentindo o glúteo médio trabalhar.',
    protectedProgression: 'Use uma faixa elástica acima dos joelhos.',
    whenToUse: 'Antes de agachamentos pesados ou Leg Press.',
    alternatives: [],
    videoUrl: 'https://www.canva.com/design/DAHdpQG-b-A/F3PV4lTlfDUU5JIR6z_fhA/watch?embed'
  }
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'Exercícios',
    question: 'Agachar faz mal para o joelho?',
    answer: 'Não! O agachamento é um movimento anatômico natural do ser humano. O que faz mal é agachar com técnica incorreta (joelhos colapsando para dentro), com carga acima da sua capacidade articular atual ou com amplitude descontrolada para a sua mobilidade de tornozelo e quadril.'
  },
  {
    id: 'faq-2',
    category: 'Exercícios',
    question: 'Leg Press faz mal para o joelho?',
    answer: 'O Leg Press é uma das melhores ferramentas para fortalecer as pernas com dor no joelho porque elimina a carga na coluna. No entanto, colocar os pés muito em baixo no carrinho ou estalar/travar os joelhos com violência no final pode causar irritação na patela. Ajuste os pés no meio/topo e mantenha a descida controlada.'
  },
  {
    id: 'faq-3',
    category: 'Treino',
    question: 'Posso continuar correndo se sinto dor no joelho?',
    answer: 'Se a dor na corrida for acima de 3 em uma escala de 0 a 10, ou se o joelho inchar nas 24h seguintes, você deve pausar temporariamente a corrida de alto impacto e focar em fortalecimento na musculação. A corrida é um impacto repetitivo de até 3x o peso corporal; fortaleça a estrutura muscular primeiro.'
  },
  {
    id: 'faq-4',
    category: 'Exercícios',
    question: 'Posso fazer cadeira extensora?',
    answer: 'Sim, mas com ajustes estratégicos. Se a extensão total (topo) provocar fisgada na patela, trabalhe em amplitude reduzida ou faça Isometria Protegida entre 45° e 60°. Evite dar "chutes" rápidos com cargas excessivas.'
  },
  {
    id: 'faq-5',
    category: 'Sintomas',
    question: 'Estalo no joelho significa lesão grave?',
    answer: 'Nem todo estalo é lesão! Estalos sem dor geralmente são apenas crepitação articular (bolhas de ar no líquido sinovial ou o deslizar de tendões). Preocupe-se apenas se o estalo vier acompanhado de dor afiada, inchaço ou sensação de travamento articular.'
  },
  {
    id: 'faq-6',
    category: 'Sintomas',
    question: 'Dor no joelho sempre significa que a lesão piorou?',
    answer: 'Não necessariamente. A dor é um alarme de sensibilidade do sistema nervoso. Muitas vezes é apenas uma sobrecarga temporária do tecido que não estava acostumado com aquele volume ou velocidade. Usando o Assistente do Joelho, você aprende a ajustar o treino sem precisar parar tudo.'
  },
  {
    id: 'faq-7',
    category: 'Mitos',
    question: 'Devo usar joelheira de neoprene em todos os treinos?',
    answer: 'A joelheira dá sensação de aquecimento e estabilidade proprioceptiva, mas ela não substitui a força dos seus músculos e glúteos. Use como um auxílio de conforto, mas não dependa dela para sustentar cargas que seu joelho não suportaria sem ela.'
  },
  {
    id: 'faq-8',
    category: 'Treino',
    question: 'Como saber se devo aumentar a carga ou manter?',
    answer: 'Regra da Progressão Protegida: Só aumente a carga se você concluiu todas as séries do treino anterior com técnica impecável E se o joelho ficou completamente sem dor ou inchaço nas 24 a 48 horas seguintes.'
  }
];

// Interactive Decision Map structure for Card 8 (Assistente do Joelho)
export const ASSISTANT_FLOWS = {
  timing: [
    { id: 'antes', label: 'Antes do treino' },
    { id: 'durante', label: 'Durante o exercício' },
    { id: 'apos', label: 'Após terminar' },
    { id: 'dia_seguinte', label: 'No dia seguinte' }
  ]
};

const DEFAULT_WORKOUT_PRESCRIPTION = {
  sets: '3 séries',
  reps: '8 a 12 repetições (respeitando a DOR como informação)',
  rest: '1 minuto de intervalo',
};

export const WORKOUT_ROUTINES: WorkoutRoutine[] = [
  {
    id: 'A',
    title: 'TREINO A',
    subtitle: 'Estabilidade, ativação posterior e padrão bilateral em base ampla',
    exercises: [
      { exerciseId: 'single-leg-isometric', displayName: 'Single Legs', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'transferencia-peso-guiada', displayName: 'Transferência de peso', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'cadeira-abdutora', displayName: 'Cadeira abdutora', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'stiff', displayName: 'Stiff', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'bulgaro', displayName: 'Búlgaro', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'sumo-barra', displayName: 'Agachamento sumô com barra', ...DEFAULT_WORKOUT_PRESCRIPTION },
    ],
  },
  {
    id: 'B',
    title: 'TREINO B',
    subtitle: 'Estabilidade, controle anterior e fortalecimento de quadríceps',
    exercises: [
      { exerciseId: 'single-leg-isometric', displayName: 'Single Legs', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'transferencia-peso-guiada', displayName: 'Transferência de peso', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'sumo', displayName: 'Sumô com halter', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'extensora', displayName: 'Cadeira extensora', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'agachamento-livre', displayName: 'Agachamento livre', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'leg-press', displayName: 'Leg press', ...DEFAULT_WORKOUT_PRESCRIPTION },
    ],
  },
  {
    id: 'C',
    title: 'TREINO C',
    subtitle: 'Ênfase em cadeia posterior, glúteos e proteção articular',
    exercises: [
      { exerciseId: 'leg-press', displayName: 'Leg press', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'stiff', displayName: 'Stiff', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'hip-thrust', displayName: 'Elevação Pélvica', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'cadeira-flexora', displayName: 'Cadeira flexora', ...DEFAULT_WORKOUT_PRESCRIPTION },
      { exerciseId: 'levantamento-terra', displayName: 'Levantamento terra', ...DEFAULT_WORKOUT_PRESCRIPTION },
    ],
  },
];
