import { Category } from '../types';

export const CATALOG: Category[] = [
  {
    id: 'mercearia',
    name: 'Mercearia',
    icon: 'Package',
    products: [
      {
        id: 'arroz',
        name: 'Arroz',
        variations: [
          { id: 'branco', name: 'Branco' },
          { id: 'integral', name: 'Integral' },
          { id: 'parboilizado', name: 'Parboilizado' },
        ],
      },
      {
        id: 'feijao',
        name: 'Feijão',
        variations: [
          { id: 'carioca', name: 'Carioca' },
          { id: 'preto', name: 'Preto' },
          { id: 'fradinho', name: 'Fradinho' },
        ],
      },
      {
        id: 'macarrao',
        name: 'Macarrão',
        variations: [
          { id: 'espaguete', name: 'Espaguete' },
          { id: 'parafuso', name: 'Parafuso' },
          { id: 'penne', name: 'Penne' },
        ],
      },
      {
        id: 'oleo',
        name: 'Óleo',
        variations: [
          { id: 'soja', name: 'Soja' },
          { id: 'girassol', name: 'Girassol' },
          { id: 'milho', name: 'Milho' },
        ],
      },
      {
        id: 'acucar',
        name: 'Açúcar',
        variations: [
          { id: 'refinado', name: 'Refinado' },
          { id: 'cristal', name: 'Cristal' },
          { id: 'demerara', name: 'Demerara' },
        ],
      },
      {
        id: 'cafe',
        name: 'Café',
        variations: [
          { id: 'torrado-moido', name: 'Torrado e Moído' },
          { id: 'soluvel', name: 'Solúvel' },
          { id: 'em-graos', name: 'Em Grãos' },
        ],
      },
      {
        id: 'cha',
        name: 'Chá',
        variations: [
          { id: 'preto', name: 'Preto' },
          { id: 'verde', name: 'Verde' },
          { id: 'camomila', name: 'Camomila' },
        ],
      },
      {
        id: 'achocolatado',
        name: 'Achocolatado',
        variations: [
          { id: 'po', name: 'Pó' },
          { id: 'liquido', name: 'Líquido' },
        ],
      },
      {
        id: 'pipoca',
        name: 'Pipoca',
        variations: [
          { id: 'natural', name: 'Natural' },
          { id: 'microondas', name: 'Micro-ondas' },
        ],
      },
      {
        id: 'farinha',
        name: 'Farinha',
        variations: [
          { id: 'trigo', name: 'Trigo' },
          { id: 'rosca', name: 'Rosca' },
          { id: 'mandioca', name: 'Mandioca' },
        ],
      },
      {
        id: 'amido-fermento',
        name: 'Amido e Fermento',
        variations: [
          { id: 'amido-milho', name: 'Amido de Milho' },
          { id: 'fermento-quimico', name: 'Fermento Químico' },
          { id: 'fermento-biologico', name: 'Fermento Biológico' },
        ],
      },
      {
        id: 'molho-extrato',
        name: 'Molho e Extrato',
        variations: [
          { id: 'molho-tomate', name: 'Molho de Tomate' },
          { id: 'extrato-tomate', name: 'Extrato de Tomate' },
          { id: 'ketchup', name: 'Ketchup' },
          { id: 'maionese', name: 'Maionese' },
        ],
      },
      {
        id: 'condimentos',
        name: 'Condimentos',
        variations: [
          { id: 'sal-refinado', name: 'Sal Refinado' },
          { id: 'sal-grosso', name: 'Sal Grosso' },
          { id: 'azeite', name: 'Azeite' },
          { id: 'vinagre', name: 'Vinagre' },
          { id: 'tempero-pronto', name: 'Tempero Pronto' },
        ],
      },
      {
        id: 'outros-mercearia',
        name: 'Outros Mercearia',
        variations: [
          { id: 'leite-condensado', name: 'Leite Condensado' },
          { id: 'creme-leite', name: 'Creme de Leite' },
          { id: 'gelatina', name: 'Gelatina' },
          { id: 'gordura-animal', name: 'Gordura Animal' },
        ],
      },
    ],
  },
  {
    id: 'limpeza',
    name: 'Limpeza',
    icon: 'Trash2',
    products: [
      {
        id: 'detergente',
        name: 'Detergente',
        variations: [
          { id: 'neutro', name: 'Neutro' },
          { id: 'coco', name: 'Coco' },
        ],
      },
      {
        id: 'desinfetante',
        name: 'Desinfetante',
        variations: [
          { id: 'lavanda', name: 'Lavanda' },
          { id: 'pinho', name: 'Pinho' },
        ],
      },
      {
        id: 'sabao',
        name: 'Sabão',
        variations: [
          { id: 'em-po', name: 'Em Pó' },
          { id: 'liquido', name: 'Líquido' },
        ],
      },
      {
        id: 'amaciante',
        name: 'Amaciante',
        variations: [
          { id: 'concentrado', name: 'Concentrado' },
          { id: 'regular', name: 'Regular' },
        ],
      },
      {
        id: 'agua-sanitaria-alcool',
        name: 'Água Sanitária e Álcool',
        variations: [
          { id: 'agua-sanitaria', name: 'Água Sanitária' },
          { id: 'alcool-liquido', name: 'Álcool Líquido' },
          { id: 'alcool-gel', name: 'Álcool em Gel' },
        ],
      },
      {
        id: 'utensilios-limpeza',
        name: 'Utensílios de Limpeza',
        variations: [
          { id: 'esponja-aco', name: 'Esponja de Aço' },
          { id: 'lustra-moveis', name: 'Lustra Móveis' },
          { id: 'inseticida', name: 'Inseticida' },
          { id: 'saco-lixo', name: 'Saco de Lixo' },
        ],
      },
      {
        id: 'papeis-limpeza',
        name: 'Papéis e Guardanapos',
        variations: [
          { id: 'papel-toalha', name: 'Papel Toalha' },
          { id: 'guardanapo', name: 'Guardanapo' },
        ],
      },
    ],
  },
  {
    id: 'higiene',
    name: 'Higiene Pessoal',
    icon: 'Bath',
    products: [
      {
        id: 'banho',
        name: 'Banho',
        variations: [
          { id: 'sabonete-barra', name: 'Sabonete em Barra' },
          { id: 'sabonete-liquido', name: 'Sabonete Líquido' },
          { id: 'shampoo', name: 'Shampoo' },
          { id: 'condicionador', name: 'Condicionador' },
        ],
      },
      {
        id: 'higiene-bucal',
        name: 'Higiene Bucal',
        variations: [
          { id: 'creme-dental', name: 'Creme Dental' },
          { id: 'escova-dente', name: 'Escova de Dente' },
          { id: 'enxaguante-bucal', name: 'Enxaguante Bucal' },
        ],
      },
      {
        id: 'outros-higiene',
        name: 'Outros Higiene',
        variations: [
          { id: 'papel-higienico', name: 'Papel Higiênico' },
          { id: 'desodorante', name: 'Desodorante' },
          { id: 'absorvente', name: 'Absorvente' },
          { id: 'algodao', name: 'Algodão' },
        ],
      },
    ],
  },
  {
    id: 'hortifruti',
    name: 'Hortifruti',
    icon: 'Apple',
    products: [
      {
        id: 'frutas',
        name: 'Frutas',
        variations: [
          { id: 'banana', name: 'Banana' },
          { id: 'maca', name: 'Maçã' },
          { id: 'limao', name: 'Limão' },
          { id: 'mamao', name: 'Mamão' },
          { id: 'melao', name: 'Melão' },
          { id: 'laranja', name: 'Laranja' },
          { id: 'abacaxi', name: 'Abacaxi' },
          { id: 'morango', name: 'Morango' },
          { id: 'maracuja', name: 'Maracujá' },
          { id: 'melancia', name: 'Melancia' },
        ],
      },
      {
        id: 'verduras',
        name: 'Verduras',
        variations: [
          { id: 'alface', name: 'Alface' },
          { id: 'repolho', name: 'Repolho' },
          { id: 'vagem', name: 'Vagem' },
          { id: 'tomate', name: 'Tomate' },
          { id: 'pepino', name: 'Pepino' },
          { id: 'cebola', name: 'Cebola' },
          { id: 'chuchu', name: 'Chuchu' },
        ],
      },
      {
        id: 'legumes-raizes',
        name: 'Legumes e Raízes',
        variations: [
          { id: 'batata-inglesa', name: 'Batata Inglesa' },
          { id: 'batata-doce', name: 'Batata Doce' },
          { id: 'cenoura', name: 'Cenoura' },
        ],
      },
    ],
  },
  {
    id: 'frios-laticinios',
    name: 'Frios e Laticínios',
    icon: 'Milk',
    products: [
      {
        id: 'leite-derivados',
        name: 'Leite e Derivados',
        variations: [
          { id: 'leite-integral', name: 'Leite Integral' },
          { id: 'leite-desnatado', name: 'Leite Desnatado' },
          { id: 'leite-sem-lactose', name: 'Leite Sem Lactose' },
          { id: 'manteiga', name: 'Manteiga' },
          { id: 'iogurte', name: 'Iogurte' },
          { id: 'requeijao', name: 'Requeijão' },
        ],
      },
      {
        id: 'frios',
        name: 'Frios',
        variations: [
          { id: 'queijo-mussarela', name: 'Queijo Mussarela' },
          { id: 'queijo-prato', name: 'Queijo Prato' },
          { id: 'queijo-minas', name: 'Queijo Minas' },
          { id: 'presunto', name: 'Presunto' },
        ],
      },
    ],
  },
  {
    id: 'bebidas',
    name: 'Bebidas',
    icon: 'Coffee',
    products: [
      {
        id: 'agua-suco',
        name: 'Água e Suco',
        variations: [
          { id: 'agua-mineral', name: 'Água Mineral' },
          { id: 'suco-uva', name: 'Suco de Uva' },
          { id: 'suco-laranja', name: 'Suco de Laranja' },
          { id: 'suco-caju', name: 'Suco de Caju' },
        ],
      },
      {
        id: 'refrigerante-alcool',
        name: 'Refrigerante e Alcoólicos',
        variations: [
          { id: 'refrigerante-cola', name: 'Refrigerante Cola' },
          { id: 'refrigerante-guarana', name: 'Refrigerante Guaraná' },
          { id: 'cerveja', name: 'Cerveja' },
          { id: 'vinho', name: 'Vinho' },
        ],
      },
    ],
  },
  {
    id: 'carnes-congelados',
    name: 'Carnes e Congelados',
    icon: 'Beef',
    products: [
      {
        id: 'carne-bovina',
        name: 'Carne Bovina',
        variations: [
          { id: 'bife-alcatra', name: 'Bife Alcatra' },
          { id: 'bife-contra-file', name: 'Bife Contra Filé' },
          { id: 'carne-moida', name: 'Carne Moída' },
        ],
      },
      {
        id: 'frango-porco',
        name: 'Frango e Porco',
        variations: [
          { id: 'peito-frango', name: 'Peito de Frango' },
          { id: 'coxa-frango', name: 'Coxa de Frango' },
          { id: 'carne-porco-lombo', name: 'Carne de Porco Lombo' },
          { id: 'carne-porco-costelinha', name: 'Carne de Porco Costelinha' },
        ],
      },
      {
        id: 'embutidos',
        name: 'Embutidos',
        variations: [
          { id: 'salsicha', name: 'Salsicha' },
          { id: 'linguica-toscana', name: 'Linguiça Toscana' },
          { id: 'linguica-calabresa', name: 'Linguiça Calabresa' },
        ],
      },
    ],
  },
  {
    id: 'padaria-doces',
    name: 'Padaria e Doces',
    icon: 'Store',
    products: [
      {
        id: 'paes',
        name: 'Pães',
        variations: [
          { id: 'pao-frances', name: 'Pão Francês' },
          { id: 'pao-integral', name: 'Pão Integral' },
          { id: 'pao-forma', name: 'Pão de Forma' },
          { id: 'pao-doce', name: 'Pão Doce' },
        ],
      },
      {
        id: 'bolos-tortas',
        name: 'Bolos e Tortas',
        variations: [
          { id: 'bolo-simples', name: 'Bolo Simples' },
          { id: 'torta-salgada', name: 'Torta Salgada' },
          { id: 'torta-doce', name: 'Torta Doce' },
        ],
      },
      {
        id: 'lanches-biscoitos',
        name: 'Lanches e Biscoitos',
        variations: [
          { id: 'salgadinhos', name: 'Salgadinhos' },
          { id: 'salgados-assados', name: 'Salgados Assados' },
          { id: 'bolacha-recheada', name: 'Bolacha Recheada' },
          { id: 'bolacha-agua-sal', name: 'Bolacha Água e Sal' },
          { id: 'sanduiche-natural', name: 'Sanduíche Natural' },
        ],
      },
    ],
  },
  {
    id: 'utilidades',
    name: 'Utilidades e Outros',
    icon: 'Lightbulb',
    products: [
      {
        id: 'casa',
        name: 'Para Casa',
        variations: [
          { id: 'rodo', name: 'Rodo' },
          { id: 'vassoura', name: 'Vassoura' },
          { id: 'fosforo', name: 'Fósforo' },
          { id: 'lampada', name: 'Lâmpada' },
          { id: 'filtro-cafe', name: 'Filtro de Café' },
        ],
      },
    ],
  },
];
