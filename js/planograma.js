// PLANOGRAMA DIGITAL do quiosque.
// É só dado: diz qual peça fica em qual prateleira e em que ordem. A página
// (js/quiosque.js) desenha o que estiver aqui; o catálogo e o estoque continuam
// vindo de dados.js e estoque.js. Trocar uma peça de lugar = mudar uma linha.
//
// Campos de cada item:
//   pos         ordem na prateleira (da esquerda para a direita)
//   sku         id da peça no catálogo
//   variante    foto usada na prateleira: 'frente' | 'tres-quartos' | 'kit' | 'livre' (omitido = automático)
//   modelo3d    variante 3D, quando existir (hoje: nenhuma peça tem modelo real)
//   publicado   false tira a peça da prateleira sem apagar a linha
//   prioridade  1 = destaque comercial (vem primeiro quando há empate de posição)
// Uma prateleira também pode ser preenchida por regra ("tudo o que chegou hoje"),
// para que peças novas publicadas pela equipe apareçam sem editar este arquivo.
import { MARCA } from './config.js';

const item = (pos, sku, extra = {}) => ({ pos, sku, publicado: true, prioridade: 2, ...extra });
// linha da casa: cada cor em leitura e em sol, lado a lado
const linha = (formato, cores) => cores.flatMap((cor, i) => [item(i * 2 + 1, `${formato}-${cor}-leitura`), item(i * 2 + 2, `${formato}-${cor}-sol`)]);

export const PLANOGRAMA = {
  ambiente: { id: 'quiosque-cidade-jardim', nome: 'Quiosque Visionari', local: 'Shopping Cidade Jardim', versao: 1 },
  expositores: [
    {
      id: 'vitrine', nome: 'Vitrine', descricao: 'O que acabou de chegar e o que a equipe destacou.',
      prateleiras: [
        { id: 'vitrine-novidades', titulo: 'Chegou hoje', regra: 'novo', limite: 10, catalogo: 'colecao.html?ver=novo' },
        { id: 'vitrine-destaques', titulo: 'Destaques da curadoria', regra: 'destaque', limite: 10, catalogo: 'colecao.html' },
      ],
    },
    {
      id: 'illesteva', nome: 'Illesteva', marca: 'illesteva', descricao: 'Nova York no desenho, Itália e França na fabricação.',
      prateleiras: [
        {
          id: 'illesteva-solar', titulo: 'Solares', colecao: 'Solar', catalogo: 'colecao.html?marca=illesteva&tipo=Solar',
          itens: [
            item(1, 'illesteva-telluride-havana-brown', { prioridade: 1 }),
            item(2, 'illesteva-telluride-bordeaux'),
            item(3, 'illesteva-wynwood-ii-rose-gold-grey-flat'),
            item(4, 'illesteva-washington-black-grey-flat'),
            item(5, 'illesteva-wilson-crystal-black-swarovski'),
            item(6, 'illesteva-tompkins-titanium-tortoise'),
            item(7, 'illesteva-sydney-black-rose-mirror'),
            item(8, 'illesteva-sterling-matte-black-grey-flat'),
          ],
        },
        {
          id: 'illesteva-receituario', titulo: 'Receituário', colecao: 'Receituário', catalogo: 'colecao.html?marca=illesteva&tipo=Receituário',
          itens: [item(1, 'illesteva-toscana-brown-optical'), item(2, 'illesteva-tennessee-black-optical')],
        },
      ],
    },
    {
      id: 'casa', nome: MARCA.nome, marca: 'propria', descricao: 'A linha da casa: leitura e sol, em três desenhos.',
      prateleiras: [
        { id: 'casa-redondo', titulo: 'Redondos', colecao: 'Redondo', catalogo: 'colecao.html?marca=propria&formato=redondo', itens: linha('redondo', ['azul-tartaruga', 'tartaruga-marrom', 'verde-solido', 'verde-cristal']) },
        { id: 'casa-panto', titulo: 'Panto', colecao: 'Panto', catalogo: 'colecao.html?marca=propria&formato=panto', itens: linha('panto', ['tartaruga-marrom', 'tartaruga-amarela', 'verde-solido', 'preto']) },
        { id: 'casa-quadrado', titulo: 'Quadrados', colecao: 'Quadrado', catalogo: 'colecao.html?marca=propria&formato=quadrado', itens: linha('quadrado', ['tartaruga-marrom', 'tartaruga-amarela', 'verde-solido', 'preto']) },
      ],
    },
  ],
};
