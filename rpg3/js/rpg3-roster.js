/* rpg3-roster.js — registros de reserva dos personagens do RPG III.
   Usados quando o Supabase não responde (ou não traz algum campo). Se o banco trouxer
   idade, habilidades ou história para um personagem, o valor do banco tem prioridade. */
const RPG3_ROSTER = [
 {
  "id": "natasha",
  "nome": "Natasha Clifford Weber",
  "idade": "25 anos",
  "habilidades": [
   "Feixe e Esfera Psíquicos",
   "Controle e invasão mental, ilusões",
   "Escudo e Armadura Psíquica",
   "Telecinese ampliada",
   "Orbe Psíquico Explosivo Supremo (ataque máximo)"
  ],
  "historia": "Natasha nasceu como filha mais velha da Rainha Elizabeth Clifford Weber, criada desde o nascimento para assumir o trono britânico e comandar a Weber, o maior conglomerado econômico e tecnológico da Europa. Apesar da criação rígida da realeza, sua infância foi marcada por momentos simples ao lado de Joel Miller, seu melhor amigo — o refúgio dos dois era uma casinha na árvore, escondida nos jardins do palácio, onde podiam esquecer o peso da coroa. Ao atingir a idade adulta, foi enviada para Paladis para expandir a influência da Weber no continente, e foi nesse período que entrou em contato com a Pedra do Poder, despertando habilidades psíquicas extraordinárias. Após cumprir sua missão, retornou à Inglaterra ao lado de Joel, agora seu marido, e hoje é mãe de quatro filhos — Lara, Nathalia, Rebeca e Theo — enquanto aguarda o dia de assumir oficialmente o trono. Por trás da imagem de princesa existe uma mulher extremamente humana: acredita que governar significa servir, nunca viu alguém como inferior e não acredita que sangue nobre torna uma pessoa melhor. Seu maior orgulho não é ser princesa — é ser esposa, é ser mãe, é ser alguém de quem seu povo possa sentir orgulho. Para ela, poder existe para proteger, nunca para dominar; jamais pisaria sobre inocentes para alcançar um objetivo, e respeita absolutamente qualquer pessoa, independentemente de riqueza, cargo ou classe social — um faxineiro merece exatamente o mesmo respeito que um rei. Raramente decide por impulso: primeiro observa, depois escuta, depois analisa, e só então decide. Mesmo sob extrema pressão mantém a calma e dificilmente levanta a voz — quando todos estão desesperados, Natasha normalmente é quem transmite segurança. Antes de qualquer decisão importante, pensa: \"Quem será afetado por isso?\". Em combate, evita matar quando existe outra alternativa, mas, quando entende que não há escolha, age sem hesitar — nunca por ódio, sempre por dever. Com Joel, abaixa completamente a guarda: é romântica, carinhosa, brincalhona e delicada, e ele é praticamente a única pessoa que conhece todos os seus medos. Com os filhos, faz questão de participar da criação deles — conta histórias, cozinha, pinta e brinca — sem nunca usar sua posição para intimidá-los. Seu maior medo não é morrer: é falhar como mãe, como esposa, como rainha. \"O verdadeiro poder existe para proteger, nunca para oprimir.\"",
  "imgs": [
   "../rpg1/img/natasha1.jpg",
   "../rpg1/img/natasha2.jpg",
   "../rpg1/img/natasha3.jpg"
  ]
 },
 {
  "id": "joel",
  "nome": "Joel Miller",
  "idade": "",
  "habilidades": [
   "Sem poderes sobrenaturais",
   "Estratégia militar e diplomacia",
   "Excelente combatente corpo a corpo",
   "Ótima pontaria"
  ],
  "historia": "Joel nasceu na Inglaterra em uma família humilde: sua mãe trabalhava como cozinheira no palácio, enquanto seu pai cuidava dos jardins reais e dos animais da família Weber. Foi na infância que conheceu Natasha — apesar da enorme diferença social, tornaram-se inseparáveis, e a casinha na árvore escondida nos jardins do palácio virou o lugar dos momentos mais felizes de ambos. Quando ainda era jovem, seus pais morreram em um acidente, e Joel se tornou responsável por criar os irmãos mais novos, Elliot e Tyler — que, com o tempo, seguiram um caminho de crime e traição, uma das maiores dores de sua vida. Percebendo seu caráter, o Rei da Inglaterra o apadrinhou, dando-lhe formação política, empresarial, diplomática e militar. Quando Natasha foi enviada a Paladis, Joel a acompanhou como conselheiro e chegou a Ministro das Relações Exteriores; hoje, de volta à Inglaterra como Vice-Presidente da Weber, é considerado a mente estratégica e o maior apoio da futura rainha. Joel nunca desejou riqueza, títulos ou fama — tudo o que sempre quis foi proteger quem ama. Acredita que justiça vale mais que poder e que um líder não é aquele que aparece mais, mas aquele que carrega o peso das decisões para que os outros possam viver em paz. Raramente age por impulso: observa, monta um plano, só então age, e costuma enxergar consequências que passam despercebidas por outros. Em combate, protege os aliados antes de qualquer coisa, priorizando vencer com inteligência em vez de força. Diferente do que muitos imaginam, Joel não é um homem calado — gosta de conversar, contar histórias e fazer piadas, com um humor inteligente que aparece principalmente com Natasha, de quem adora implicar só para vê-la revirar os olhos ou sorrir. Mas sabe exatamente quando deixar o lado descontraído de lado: em reuniões, negociações ou perigo, sua voz muda, fica firme e objetiva, sem precisar levantar o tom. A única coisa que evita comentar são seus próprios sentimentos — prefere carregar esse peso sozinho, e a única pessoa diante de quem baixa completamente a guarda é Natasha. Nos momentos livres, tem paixão por mecânica — adora passar horas na garagem mexendo em carruagens e motores, um hábito herdado da origem humilde do pai. Mas nada supera os momentos com a família reunida, e provocar Natasha continua sendo um dos seus passatempos favoritos. \"Um líder não é aquele que anda na frente. É aquele que garante que todos consigam voltar para casa.\"",
  "imgs": [
   "../rpg1/img/joel1.jpg",
   "../rpg1/img/joel2.jpg",
   "../rpg1/img/joel3.jpg"
  ]
 },
 {
  "id": "cassandra",
  "nome": "Cassandra d'Ia Fontaine Lancaster",
  "idade": "311 ~ 31 anos em idade humana",
  "habilidades": [
   "Influência Mental",
   "Absorção de Vitalidade",
   "Aprimoramento Físico"
  ],
  "historia": "Cassandra é um ser híbrido: consegue ser dois tipos de seres diferentes em um só, o que lhe permite transitar tranquilamente entre os humanos, sem que a notem, mesmo sendo a última sereia restante. Isso tudo graças — ou culpa, como ela gosta de dizer — a um humano que capturou sua mãe e a engravidou. Daí nasceu Cassandra, filha de uma sereia e ao mesmo tempo filha de um humano. Ao longo dos anos, as sereias foram caçadas, uma a uma, apontadas como maiores inimigas dos marinheiros, até não sobrar mais nenhuma — exceto Cassandra, a única sobrevivente. Viu todos os seus amigos e familiares serem pegos pelas redes dos humanos, mortos, torturados. Por isso, enquanto estiver viva, jura vingança por todos os seus companheiros falecidos. Há 8 anos anda disfarçada no meio deles, trabalhando como \"detetive\" dos casos da cidade. Seu nome é consideravelmente famoso pela quantidade de casos solucionados e pela eficiência de seu trabalho. Durante esse tempo, não criou relações com ninguém da cidade onde trabalha — está lá para ser profissional, não para ser amiga. Poderes: seu canto mortal encanta qualquer um que esteja perto o suficiente para ouvi-lo. Controla os mares e as marés a seu favor, cria ilusões e manipula vontades; suas unhas, tanto na forma humana quanto sereia, carregam um veneno mortal. Personalidade: fria, mas educada quando o trabalho exige. Indiferente à maioria das coisas, mas muito esperta por ter vivido tanto tempo assim. Ama o mar, mas gostaria que ele fosse igual ao que se lembra de quando era pequena. Fraquezas: sério problema de desidratação em forma humana; ouvido altamente sensível a barulhos altos; torna-se fraca durante noites de lua cheia.",
  "imgs": [
   "../rpg1/img/cass1.jpg",
   "../rpg1/img/cass2jpg.jpg",
   "../rpg1/img/cass3.jpg"
  ]
 },
 {
  "id": "thorn",
  "nome": "Thorn Leocadio Mephisto Volkov",
  "idade": "34 anos",
  "habilidades": [
   "Manipulação Espacial",
   "Distorção da Realidade"
  ],
  "historia": "Thorn é um bastardo, fruto de relacionamento não conjugal — algo visto como inadmissível na Rússia, sua terra natal. Pelas altas camadas da sociedade, era visto com desdém, privado ao longo da juventude de direitos e cargos que os demais jovens possuíam, apenas por não ser legítimo. Teve uma infância conturbada: seus pais o abandonaram quando ainda era um garotinho. Sua mãe foi exilada e morta por traição contra o Estado russo; seu pai o abandonou e constituiu nova família. Berenilde, sua tia por parte de pai, se responsabilizou por criá-lo como se fosse seu próprio filho. Após anos suportando a humilhação de ser um bastardo, Thorn ficou farto dos insultos da alta corte e, aos 30 anos, fugiu da Rússia com sua tia, instalando-se em Paladis e abrindo mão de todas as riquezas que sua família possuía em território russo. Desesperado para sustentar a si e à tia, apresentou-se para o emprego de secretário do rei e da rainha, em troca de abrigo no castelo. A rainha teve compaixão e o contratou — Thorn se mantém firme e leal à coroa desde então. Boatos dizem que é o homem em que a rainha mais confia, depois de seu marido, é claro.",
  "imgs": [
   "../rpg2/img/thorn-novo1.jpg",
   "../rpg2/img/thorn-novo2.jpg"
  ]
 },
 {
  "id": "trystan",
  "nome": "Trystan Maverine",
  "idade": "33 anos",
  "habilidades": [
   "Não possui poderes"
  ],
  "historia": "Trystan nasceu em uma família relativamente pobre e desestruturada. Seu pai, assim que soube da gravidez de sua mãe, a abandonou sem qualquer amparo, deixando-a e o filho recém-nascido à própria sorte. Ainda assim, a mãe de Trystan batalhou para lhe dar as melhores condições possíveis. As coisas começaram a mudar quando a mãe de Trystan conheceu Mediuna — a sereia rainha, que havia sido violentada pelo pai de Trystan e estava grávida na época. Ambas as mães criaram um respeito e empatia por suas situações, além de um repúdio tremendo pelo homem que as fez sofrer. Após alguns meses, Trystan, que na época tinha 6 aninhos, conheceu sua nova irmãzinha, Cassandra. Os dois sempre tiveram um vínculo saudável, apesar de serem de raças diferentes. Eram grandes amigos e inseparáveis. Quando Trystan se formou na escola, sua mãe simplesmente desaparecera de sua vida, sem deixar rastros. Abalado e sem rumo, decidiu se tornar um mercenário e deixar para trás a vida de dignidade que tinha. Em algum momento, Cassandra e Trystan se separaram por uma briga da qual ele não se recorda, e ficaram longe um do outro por exatamente 8 anos. Até que um dia ele escutou boatos de que havia uma detetive solucionando muitos casos na cidade em que morava, e foi aí que eles se encontraram novamente.",
  "imgs": [
   "../rpg1/img/trystan-new1.jpg",
   "../rpg1/img/trystan2.jpg",
   "../rpg1/img/trystan3.jpg"
  ]
 },
 {
  "id": "haku",
  "nome": "Nigihayami Haku de La Croix Ravnos",
  "idade": "1.298 anos",
  "habilidades": [
   "Manipulação Sombria",
   "\"O Eclipse\" (dissolve-se completamente nas trevas)",
   "Estrategista militar sem igual",
   "Força e velocidade sobre-humanas"
  ],
  "historia": "Filho da lendária Arleth de La Croix e de Morvain Vorath Ravnos, Haku cresceu cercado por expectativas impossíveis, aprendendo estratégia militar, diplomacia e combate enquanto outras crianças aprendiam a brincar. Ao longo de mais de um milênio viu amigos, aliados e mestres desaparecerem, e passou a acreditar que o papel de um líder era suportar a dor para que os outros não precisassem suportá-la — por muito tempo, viveu apenas pelo dever. Tudo mudou quando conheceu Arlecchino: primeiro sua pupila, depois uma das poucas pessoas capazes de enfrentá-lo intelectualmente e dividir o peso da liderança. Apaixonou-se lentamente, e isso o assustou — mas descobriu que amá-la o tornou mais forte, não mais vulnerável. O nascimento de Caelly e Ashriel transformou sua vida mais uma vez: pela primeira vez em mais de um milênio, Haku desejou não apenas sobreviver, mas viver. É extremamente reservado e um homem de poucas palavras e muitos gestos — quem não o conhece acredita que seja frio ou incapaz de sentir, mas ele sente tudo profundamente, apenas acredita que demonstrar emoções sem controle coloca outras pessoas em risco. A família sempre vem primeiro; lealdade vale mais que poder; a palavra dada é sagrada. Jamais atacaria alguém indefeso ou abandonaria um companheiro. Age quase sempre pela lógica — mas, quando sua família está em perigo, a lógica desaparece e ele se torna absolutamente implacável. Em combate, não desperdiça movimentos: cada golpe e cada sombra têm um propósito; os inimigos dizem que lutar contra ele é como enfrentar a própria noite. Seu amor é silencioso: nunca fará grandes declarações diante de uma multidão, mas atravessaria o próprio inferno para salvar quem ama sem pensar duas vezes. Demonstra isso através da presença — prepara chá para Arlecchino quando a percebe cansada, cobre os filhos com um cobertor quando adormecem no sofá, e ouve Ash explicar seus desenhos de monstros como se fossem um tratado científico. Seu maior medo não é morrer — é sobreviver à própria família, ou falhar como pai. \"A força de um homem não se mede pelas vidas que ele tira, mas pelas que ele dedica a proteger.\"",
  "imgs": [
   "../rpg2/img/kartucho-novo.jpg",
   "../rpg1/img/kartucho2.jpg",
   "../rpg2/img/kartucho-arle.jpg"
  ]
 },
 {
  "id": "arlecchino",
  "nome": "Arlecchino Fontenelle Ravencour",
  "idade": "785 anos",
  "habilidades": [
   "Manipulação Sombria e Mental",
   "Pirocinese",
   "Ascensão do Fogo Demoníaco (asas flamejantes)",
   "Combate com foice de nível mestre"
  ],
  "historia": "Nascida em uma antiga linhagem nobre marcada por intrigas, guerras e responsabilidades que jamais permitiram uma infância comum, Arlecchino aprendeu desde jovem que sentimentos poderiam comprometer decisões importantes — etiqueta, estratégia militar, diplomacia e combate vieram quase ao mesmo tempo. Ao longo dos séculos viu impérios nascerem e desaparecerem, e cada perda a tornou menos impulsiva e mais calculista, mas nunca endureceu completamente seu coração: desenvolveu, em vez disso, um senso de responsabilidade quase absoluto. Após casar-se com Haku, encontrou alguém capaz de compreender o peso que ambos carregavam, e o nascimento de Caelly e Ashriel revelou um lado maternal que poucos imaginariam existir nela. À primeira vista parece fria; na realidade, é extremamente reservada. Não demonstra carinho através de palavras — demonstra amor protegendo, organizando, antecipando problemas antes que existam. É paciente e quase impossível vê-la perder a compostura: quanto mais calma parece, maior costuma ser o perigo. Jamais abandonaria sua família, jamais colocaria inocentes em risco por conveniência e jamais quebraria sua palavra — para ela, liderança significa responsabilidade, nunca privilégio. Age pela lógica, quase nunca por impulso, e confia em poucas pessoas: perdoa erros honestos, mas não perdoa traição. Em combate, luta como uma bailarina — cada golpe é calculado, nenhum movimento é desperdiçado — e, quando ativa a Ascensão do Fogo Demoníaco, torna-se devastadora. Fala pouco, nunca grita e desmonta argumentos calmamente; o silêncio dela costuma intimidar mais do que qualquer explosão. Dentro de casa, porém, é surpreendentemente doce: aceita brincar de chá com Caelly, escuta suas perguntas filosóficas e observa Ash desenhando monstros com interesse genuíno, sempre conversando com os dois como indivíduos inteligentes, nunca os infantilizando. Seu maior medo não é morrer — é sobreviver enquanto sua família desaparece. \"O verdadeiro poder não está em destruir. Está em decidir, todos os dias, o que merece ser protegido.\"",
  "imgs": [
   "../rpg2/img/arle-nova.jpg",
   "../rpg1/img/arle1.png",
   "../rpg1/img/arle3.jpg"
  ]
 },
 {
  "id": "charlotte",
  "nome": "Charlotte Campbell",
  "idade": "35 anos",
  "habilidades": [
   "Força sobre-humana",
   "Resistência muito acima do normal",
   "Formação científica herdada dos pais"
  ],
  "historia": "Quarenta anos atrás, a Alemanha abriu um projeto ultrassecreto chamado Morgenstern — “Estrela da Manhã”. O objetivo era criar o ser humano perfeito: capaz de resistir a doenças, viver por séculos e canalizar energia cósmica em combate. Os cientistas-chefes eram um casal — ele alemão, engenheiro genético e físico teórico; ela escocesa, bióloga especialista em energia orgânica e regeneração celular. Eram os pais de Charlotte. A pesquisa esbarrou numa parede: o corpo humano adulto rejeitava a fusão cósmica. O que saiu do projeto não foi o soldado perfeito que a Alemanha queria, e sim uma mulher com força muito acima da humana — e um nome que era melhor ninguém pronunciar. Charlotte passou a vida escondida na Nova Zelândia, longe de qualquer registro, de qualquer laboratório e de qualquer família. Viveu assim até Joel encontrá-la. Ele cresceu acreditando que tinha dois irmãos, os dois mortos; descobriu adulto que tinha uma irmã mais velha, viva, e que ela sabia dele desde sempre.",
  "imgs": [
   "../rpg2/img/charlotte.jpg"
  ]
 }
];
