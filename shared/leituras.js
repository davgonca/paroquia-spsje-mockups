/* Leituras da Missa: só as referências, com um resumo e uma pergunta escritos para esta maquete (exemplos, a rever pelo pároco).
   O texto das leituras não está aqui porque tem direitos de autor: a ligação leva à página oficial do Secretariado Nacional de Liturgia. */

const dia = (primeira, salmo, segunda, evangelho, resumo, pergunta = '') => ({ primeira, salmo, segunda, evangelho, resumo, pergunta });

export const LEITURAS = {
  '2026-12-23': dia('Ml 3, 1-4.23-24', 'Sl 24', '', 'Lc 1, 57-66', 'Nasce João Batista, o nosso padroeiro. Zacarias escreve o nome do filho numa tábua, e a voz volta-lhe para louvar a Deus.', 'O que é que Deus está a fazer nascer em mim, mesmo sem eu dar conta?'),
  '2026-12-24': dia('2 Sm 7, 1-5.8b-12.14a.16', 'Sl 88', '', 'Lc 1, 67-79', 'Zacarias canta: Deus não se esqueceu do seu povo. Vem aí um sol que nasce do alto para iluminar quem está às escuras.', 'A quem posso levar hoje um pouco de luz?'),
  '2026-12-25': dia('Is 52, 7-10', 'Sl 97', 'Heb 1, 1-6', 'Jo 1, 1-18', 'A Palavra fez-se carne e veio morar connosco. É o Evangelho da Missa do dia. Na Missa da noite lê-se Lc 2, 1-14: os pastores e a manjedoura.', 'Que lugar preparei para Jesus à minha mesa?'),
  '2026-12-26': dia('At 6, 8-10; 7, 54-59', 'Sl 30', '', 'Mt 10, 17-22', 'Jesus não esconde que segui-Lo custa. Promete que, na hora difícil, o Espírito nos dá as palavras.', 'A quem me custa perdoar?'),
  '2026-12-27': dia('Sir 3, 2-6.12-14 (ou Gn 15, 1-6; 21, 1-3)', 'Sl 127 (ou Sl 104)', 'Cl 3, 12-21 (ou Heb 11, 8.11-12.17-19)', 'Lc 2, 22-40', 'Maria e José levam o Menino ao Templo. Dois velhos, Simeão e Ana, reconhecem n’Ele a luz por que esperaram a vida inteira.', 'Que avô, avó ou vizinho posso visitar esta semana?'),
  '2026-12-28': dia('1 Jo 1, 5–2, 2', 'Sl 123', '', 'Mt 2, 13-18', 'José levanta-se de noite e foge com o Menino e a Mãe para o Egito. Jesus também foi refugiado.', 'Que criança precisa que eu a proteja?'),
  '2026-12-29': dia('1 Jo 2, 3-11', 'Sl 95', '', 'Lc 2, 22-35', 'Simeão pega no Menino ao colo e já pode partir em paz: os seus olhos viram a salvação.', 'O que me dá paz ao fim do dia?'),
  '2026-12-30': dia('1 Jo 2, 12-17', 'Sl 95', '', 'Lc 2, 36-40', 'Ana, viúva e já muito velha, não sai do Templo. Quando vê Jesus, fala d’Ele a toda a gente.', 'A quem falei de Deus este ano?'),
  '2026-12-31': dia('1 Jo 2, 18-21', 'Sl 95', '', 'Jo 1, 1-18', 'No último dia do ano voltamos ao princípio: no princípio era a Palavra, e a luz brilha nas trevas.', 'Por que coisa deste ano quero dizer obrigado?'),
  '2027-01-01': dia('Nm 6, 22-27', 'Sl 66', 'Gl 4, 4-7', 'Lc 2, 16-21', 'Os pastores contam o que viram. Maria guarda tudo no coração e medita.', 'Que paz posso construir este ano, a começar em casa?'),
  '2027-01-02': dia('1 Jo 2, 22-28', 'Sl 97', '', 'Jo 1, 19-28', 'Perguntam a João Batista quem ele é. Responde: sou só uma voz. No meio de vós está Alguém que não conheceis.', 'Onde é que Jesus está perto de mim e eu ainda não reparei?'),
  '2027-01-03': dia('Is 60, 1-6', 'Sl 71', 'Ef 3, 2-3a.5-6', 'Mt 2, 1-12', 'Os Magos seguem uma estrela até Belém, ajoelham-se diante do Menino e voltam para casa por outro caminho.', 'Que presente trago a Jesus?'),
  '2027-01-04': dia('1 Jo 3, 22–4, 6', 'Sl 2', '', 'Mt 4, 12-17.23-25', 'Jesus vai viver para junto do mar, em Cafarnaum, e começa a anunciar: o Reino está perto.', 'Que passo pequeno posso dar para mudar de vida?'),
  '2027-01-05': dia('1 Jo 4, 7-10', 'Sl 71', '', 'Mc 6, 34-44', 'Cinco pães e dois peixes chegam para uma multidão, porque alguém os pôs nas mãos de Jesus.', 'O pouco que tenho, com quem o posso partilhar?'),
  '2027-01-06': dia('1 Jo 4, 11-18', 'Sl 71', '', 'Mc 6, 45-52', 'De noite, com vento contrário, Jesus vem ao encontro da barca: «Tende confiança. Sou Eu».', 'De que tenho medo?'),
  '2027-01-07': dia('1 Jo 4, 19–5, 4', 'Sl 71', '', 'Lc 4, 14-22a', 'Na sinagoga da sua terra, Jesus lê Isaías e diz que aquela boa nova aos pobres se cumpre hoje.', 'A quem posso dar hoje uma boa notícia?'),
  '2027-01-08': dia('1 Jo 5, 5-13', 'Sl 147', '', 'Lc 5, 12-16', 'Um leproso pede e Jesus toca-lhe, quando ninguém lhe tocava. Depois retira-se para rezar.', 'De quem é que toda a gente se afasta?'),
  '2027-01-09': dia('1 Jo 5, 14-21', 'Sl 149', '', 'Jo 3, 22-30', 'João Batista alegra-se por ficar para trás: Ele deve crescer, e eu diminuir.', 'Sei alegrar-me com o bem dos outros?'),
  '2027-01-10': dia('Is 42, 1-4.6-7', 'Sl 28', 'At 10, 34-38', 'Mc 1, 7-11', 'João batiza Jesus no Jordão. O céu abre-se e ouve-se a voz do Pai: «Tu és o meu Filho muito amado».', 'Sei em que dia fui batizado?'),
  '2027-01-11': dia('Heb 1, 1-6', 'Sl 96', '', 'Mc 1, 14-20', 'Jesus passa junto ao mar e chama Simão Pedro e André, que deixam as redes e O seguem.', 'Que redes me prendem?'),
  '2027-01-12': dia('Heb 2, 5-12', 'Sl 8', '', 'Mc 1, 21-28', 'Jesus ensina com autoridade: a sua palavra liberta e não oprime.', 'As minhas palavras libertam quem me ouve?'),
  '2027-01-13': dia('Heb 2, 14-18', 'Sl 104', '', 'Mc 1, 29-39', 'Jesus cura a sogra de Pedro, atende toda a cidade e, ainda de madrugada, levanta-se para rezar.', 'A que horas do dia encontro silêncio?'),
  '2027-01-14': dia('Heb 3, 7-14', 'Sl 94', '', 'Mc 1, 40-45', '«Se quiseres, podes curar-me.» Jesus compadece-se, estende a mão e diz: quero.', 'Que ferida quero mostrar a Jesus?'),
  '2027-01-15': dia('Heb 4, 1-5.11', 'Sl 77', '', 'Mc 2, 1-12', 'Quatro amigos abrem o telhado para fazer chegar um paralítico a Jesus.', 'Quem precisa que eu o leve?'),
  '2027-01-16': dia('Heb 4, 12-16', 'Sl 18', '', 'Mc 2, 13-17', 'Jesus chama Levi, o cobrador de impostos, e senta-se à mesa com quem ninguém convidava.', 'Quem falta à minha mesa?'),
  '2027-01-17': dia('1 Sm 3, 3b-10.19', 'Sl 39', '1 Cor 6, 13c-15a.17-20', 'Jo 1, 35-42', '«Vinde ver.» Dois discípulos passam o dia com Jesus, e André vai logo buscar o irmão, Simão Pedro.', 'Quem é que me trouxe até Jesus?'),
  '2027-01-18': dia('Heb 5, 1-10', 'Sl 109', '', 'Mc 2, 18-22', 'Vinho novo pede odres novos: não se vive o Evangelho com hábitos velhos.', 'Que hábito está na hora de mudar?'),
  '2027-01-19': dia('Heb 6, 10-20', 'Sl 110', '', 'Mc 2, 23-28', 'O sábado foi feito para o homem. O descanso é um presente de Deus, não um peso.', 'Consigo parar ao domingo?'),
  '2027-01-20': dia('Heb 7, 1-3.15-17', 'Sl 109', '', 'Mc 3, 1-6', 'Jesus cura a mão de um homem ao sábado, triste com a dureza dos que só vigiavam.', 'Reparo mais nas regras ou nas pessoas?'),
  '2027-01-21': dia('Heb 7, 25–8, 6', 'Sl 39', '', 'Mc 3, 7-12', 'É tanta a gente que Jesus pede uma barca para falar à multidão a partir do mar.', 'O que procuro quando procuro Jesus?'),
  '2027-01-22': dia('Heb 8, 6-13', 'Sl 84', '', 'Mc 3, 13-19', 'Jesus sobe ao monte e escolhe os Doze, para estarem com Ele e para os enviar. Na Missa de São Vicente podem ler-se outras leituras, próprias do santo.', 'Para que é que Jesus me chama?'),
  '2027-01-23': dia('Heb 9, 2-3.11-14', 'Sl 46', '', 'Mc 3, 20-21', 'Jesus nem tem tempo para comer, e há quem diga que está fora de Si.', 'Já me acharam estranho por fazer o bem?'),
  '2027-01-24': dia('Jn 3, 1-5.10', 'Sl 24', '1 Cor 7, 29-31', 'Mc 1, 14-20', 'À beira-mar, Jesus chama Simão e André: «Farei de vós pescadores de homens». É o Domingo da Palavra de Deus.', 'O que me faz levantar e seguir?'),
  '2027-01-25': dia('At 22, 3-16', 'Sl 116', '', 'Mc 16, 15-18', '«Ide por todo o mundo.» Paulo, que perseguia os cristãos, torna-se o maior dos missionários.', 'Acredito que as pessoas podem mudar?'),
  '2027-01-26': dia('2 Tm 1, 1-8', 'Sl 95', '', 'Mc 3, 31-35', 'Quem faz a vontade de Deus é para Jesus irmão, irmã e mãe.', 'Sinto a paróquia como família?'),
  '2027-01-27': dia('Heb 10, 11-18', 'Sl 109', '', 'Mc 4, 1-20', 'O semeador lança a semente por toda a parte, mesmo onde parece não valer a pena.', 'Que terra sou eu hoje?'),
  '2027-01-28': dia('Heb 10, 19-25', 'Sl 23', '', 'Mc 4, 21-25', 'Ninguém acende uma candeia para a pôr debaixo da cama.', 'Que dom ando a esconder?'),
  '2027-01-29': dia('Heb 10, 32-39', 'Sl 36', '', 'Mc 4, 26-34', 'A semente cresce de noite, sem o lavrador saber como. O grão de mostarda faz-se árvore.', 'Sei esperar?'),
  '2027-01-30': dia('Heb 11, 1-2.8-19', 'Lc 1, 69-75', '', 'Mc 4, 35-41', 'No meio da tempestade, Jesus dorme na barca. Acordam-No, e faz-se grande bonança.', 'Que tempestade entrego hoje a Jesus?'),
  '2027-01-31': dia('Dt 18, 15-20', 'Sl 94', '1 Cor 7, 32-35', 'Mc 1, 21-28', 'Na sinagoga de Cafarnaum todos se admiram: a palavra de Jesus faz o que diz.', 'Faço aquilo que digo?'),

  /* Daqui para a frente, só domingos e grandes dias */
  '2027-02-02': dia('Ml 3, 1-4', 'Sl 23', 'Heb 2, 14-18', 'Lc 2, 22-40', 'Jesus, luz das nações, entra no Templo ao colo de Maria e José.'),
  '2027-02-07': dia('Jb 7, 1-4.6-7', 'Sl 146', '1 Cor 9, 16-19.22-23', 'Mc 1, 29-39', 'Jesus cura, serve e reza de madrugada. Depois segue caminho para outras terras.'),
  '2027-02-10': dia('Jl 2, 12-18', 'Sl 50', '2 Cor 5, 20–6, 2', 'Mt 6, 1-6.16-18', 'Esmola, oração e jejum, sem dar nas vistas: o Pai vê o que está escondido.'),
  '2027-02-14': dia('Gn 9, 8-15', 'Sl 24', '1 Pe 3, 18-22', 'Mc 1, 12-15', 'Quarenta dias no deserto. Jesus é tentado e sai de lá a anunciar o Reino.'),
  '2027-02-21': dia('Gn 22, 1-2.9a.10-13.15-18', 'Sl 115', 'Rm 8, 31b-34', 'Mc 9, 2-10', 'No alto do monte, Jesus aparece cheio de luz: uma pausa para ganhar coragem.'),
  '2027-02-28': dia('Ex 20, 1-17', 'Sl 18', '1 Cor 1, 22-25', 'Jo 2, 13-25', 'Jesus expulsa os vendedores. A casa do Pai não é um mercado.'),
  '2027-03-07': dia('2 Cr 36, 14-16.19-23', 'Sl 136', 'Ef 2, 4-10', 'Jo 3, 14-21', 'Deus amou tanto o mundo que entregou o seu Filho.'),
  '2027-03-14': dia('Jr 31, 31-34', 'Sl 50', 'Heb 5, 7-9', 'Jo 12, 20-33', 'O grão de trigo, se morrer, dá muito fruto.'),
  '2027-03-19': dia('2 Sm 7, 4-5a.12-14a.16', 'Sl 88', 'Rm 4, 13.16-18.22', 'Mt 1, 16.18-21.24a', 'José acorda e faz o que o Anjo lhe disse, sem uma palavra.'),
  '2027-03-21': dia('Is 50, 4-7', 'Sl 21', 'Fl 2, 6-11', 'Mc 14, 1–15, 47', 'Entramos com Jesus em Jerusalém e ouvimos o relato da sua Paixão.'),
  '2027-03-25': dia('Ex 12, 1-8.11-14', 'Sl 115', '1 Cor 11, 23-26', 'Jo 13, 1-15', 'Na última ceia, Jesus levanta-se da mesa e lava os pés aos discípulos.'),
  '2027-03-26': dia('Is 52, 13–53, 12', 'Sl 30', 'Heb 4, 14-16; 5, 7-9', 'Jo 18, 1–19, 42', 'Hoje não há Missa. Ouvimos a Paixão segundo São João e adoramos a cruz.'),
  '2027-03-27': dia('Gn 1, 1–2, 2 (e outras leituras da Vigília)', 'Sl 117', 'Rm 6, 3-11', 'Mc 16, 1-7', 'Na noite da Vigília Pascal, o anjo anuncia: «Não está aqui, ressuscitou».'),
  '2027-03-28': dia('At 10, 34a.37-43', 'Sl 117', 'Cl 3, 1-4', 'Jo 20, 1-9', 'O túmulo está vazio. Pedro e João correm, e João vê e acredita.'),
  '2027-04-04': dia('At 4, 32-35', 'Sl 117', '1 Jo 5, 1-6', 'Jo 20, 19-31', 'Tomé quer ver para crer. Jesus mostra-lhe as mãos e o lado.'),
  '2027-04-05': dia('Is 7, 10-14; 8, 10', 'Sl 39', 'Heb 10, 4-10', 'Lc 1, 26-38', 'O Anjo pergunta, e Maria responde: faça-se em mim.'),
  '2027-04-11': dia('At 3, 13-15.17-19', 'Sl 4', '1 Jo 2, 1-5a', 'Lc 24, 35-48', 'Jesus ressuscitado come peixe assado com os amigos. É mesmo Ele.'),
  '2027-04-18': dia('At 4, 8-12', 'Sl 117', '1 Jo 3, 1-2', 'Jo 10, 11-18', 'O Bom Pastor conhece cada ovelha e dá a vida por ela.'),
  '2027-04-25': dia('At 9, 26-31', 'Sl 21', '1 Jo 3, 18-24', 'Jo 15, 1-8', 'Eu sou a videira, vós sois os ramos: separados, secamos.'),
  '2027-05-02': dia('At 10, 25-26.34-35.44-48', 'Sl 97', '1 Jo 4, 7-10', 'Jo 15, 9-17', 'Já não vos chamo servos, chamo-vos amigos.'),
  '2027-05-09': dia('At 1, 1-11', 'Sl 46', 'Ef 1, 17-23', 'Mc 16, 15-20', 'Jesus sobe ao Pai e deixa-nos a missão nas mãos.'),
  '2027-05-16': dia('At 2, 1-11', 'Sl 103', '1 Cor 12, 3b-7.12-13', 'Jo 20, 19-23', 'Jesus sopra sobre os discípulos: «Recebei o Espírito Santo».'),
  '2027-05-23': dia('Dt 4, 32-34.39-40', 'Sl 32', 'Rm 8, 14-17', 'Mt 28, 16-20', 'Em nome do Pai, do Filho e do Espírito Santo. E Jesus promete estar connosco todos os dias.'),
  '2027-05-27': dia('Ex 24, 3-8', 'Sl 115', 'Heb 9, 11-15', 'Mc 14, 12-16.22-26', 'Tomai: isto é o meu Corpo. A Eucaristia sai connosco para a rua.'),
  '2027-05-30': dia('Dt 5, 12-15', 'Sl 80', '2 Cor 4, 6-11', 'Mc 2, 23–3, 6', 'O sábado foi feito para o homem, e não o homem para o sábado.'),
  '2027-06-04': dia('Os 11, 1.3-4.8c-9', 'Is 12, 2-6', 'Ef 3, 8-12.14-19', 'Jo 19, 31-37', 'Do lado aberto de Jesus saem sangue e água: um coração que se dá até ao fim.'),
  '2027-06-06': dia('Gn 3, 9-15', 'Sl 129', '2 Cor 4, 13–5, 1', 'Mc 3, 20-35', 'Uma casa dividida não se aguenta de pé.'),
  '2027-06-13': dia('Ez 17, 22-24', 'Sl 91', '2 Cor 5, 6-10', 'Mc 4, 26-34', 'O Reino cresce como o grão de mostarda, a mais pequena das sementes.'),
  '2027-06-20': dia('Jb 38, 1.8-11', 'Sl 106', '2 Cor 5, 14-17', 'Mc 4, 35-41', 'Jesus acalma o mar e pergunta: porque estais tão assustados?'),
  '2027-06-24': dia('Is 49, 1-6', 'Sl 138', 'At 13, 22-26', 'Lc 1, 57-66.80', 'Nasce o nosso padroeiro: «O seu nome é João».'),
  '2027-06-27': dia('Sb 1, 13-15; 2, 23-24', 'Sl 29', '2 Cor 8, 7.9.13-15', 'Mc 5, 21-43', 'Jesus pega na mão da menina e diz: levanta-te.'),
  '2027-06-29': dia('At 12, 1-11', 'Sl 33', '2 Tm 4, 6-8.17-18', 'Mt 16, 13-19', '«Tu és Pedro, e sobre esta pedra edificarei a minha Igreja.» É a festa do nosso padroeiro.')
};

export const leiturasDoDia = (iso) => (Object.hasOwn(LEITURAS, iso) ? LEITURAS[iso] : null);

export function ligacaoOficial(iso) {
  const [ano, mes, d] = iso.split('-').map(Number);
  return `https://www.liturgia.pt/liturgiadiaria/dia.php?data=${ano}-${mes}-${d}`;
}
