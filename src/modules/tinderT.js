const path = require('path');
const { JsonStore } = require('../data/jsonStore');
const { renderMenu, getDesign } = require('../core/menuBuilder');

const store = new JsonStore(path.resolve(__dirname, '../../dados/tinderPerfis.json'), {
  perfis: {},
});

function normalizeId(raw = '') {
  return String(raw).replace(/\D/g, '');
}

function emptyProfile(id) {
  return {
    id,
    nome: '',
    idade: '',
    estadoCivil: '',
    bio: '',
    foto: '',
    seguidores: [],
    seguindo: [],
    totalSeguidores: 0,
    totalSeguindo: 0,
    dataCriacao: new Date().toISOString(),
  };
}

function updateCounters(profile) {
  profile.totalSeguidores = profile.seguidores.length;
  profile.totalSeguindo = profile.seguindo.length;
}

function getMentionedId(ctx) {
  const mention = ctx?.mentions?.[0] || ctx?.args?.[0] || '';
  return normalizeId(mention);
}

async function getDb() {
  return store.read();
}

async function salvarPerfil(db) {
  return store.write(db);
}

function profileText(profile, designName = 'TinderT') {
  const design = getDesign();

  return renderMenu({
    title: `${design.headerEmoji === '✨' ? '👤' : design.sectionEmoji} Perfil ${designName}`,
    items: [
      `ID: ${profile.id}`,
      `Nome: ${profile.nome || 'Não definido'}`,
      `Idade: ${profile.idade || 'Não definida'}`,
      `Estado civil: ${profile.estadoCivil || 'Não definido'}`,
      `Bio: ${profile.bio || 'Sem bio'}`,
      `Foto: ${profile.foto || 'Sem foto'}`,
      `Seguidores: ${profile.totalSeguidores}`,
      `Seguindo: ${profile.totalSeguindo}`,
      `Criado em: ${new Date(profile.dataCriacao).toLocaleString('pt-BR')}`,
    ],
  });
}

async function criarperfilT(ctx) {
  const userId = normalizeId(ctx.sender);
  const db = await getDb();

  if (db.perfis[userId]) {
    return 'Você já possui um perfil. Use os comandos de edição para atualizar.';
  }

  const profile = emptyProfile(userId);
  profile.nome = ctx.pushName || ctx.nome || '';
  db.perfis[userId] = profile;
  await salvarPerfil(db);

  return '✅ Perfil criado com sucesso. Use perfilT para visualizar.';
}

async function perfilT(ctx) {
  const db = await getDb();
  const targetId = getMentionedId(ctx) || normalizeId(ctx.sender);
  const profile = db.perfis[targetId];

  if (!profile) return 'Perfil não encontrado. Use criarperfilT para começar.';
  return profileText(profile);
}

async function editField(ctx, field, label) {
  const userId = normalizeId(ctx.sender);
  const value = ctx.args?.join(' ').trim();
  if (!value) return `Informe o novo ${label}.`;

  const db = await getDb();
  const profile = db.perfis[userId];
  if (!profile) return 'Você ainda não possui perfil. Use criarperfilT.';

  profile[field] = value;
  await salvarPerfil(db);
  return `✅ ${label} atualizado.`;
}

async function seguirT(ctx) {
  const followerId = normalizeId(ctx.sender);
  const targetId = getMentionedId(ctx);

  if (!targetId) return 'Marque ou informe o ID de quem você quer seguir. Ex: seguirT @usuario';
  if (targetId === followerId) return 'Você não pode seguir a si mesmo.';

  const db = await getDb();
  const follower = db.perfis[followerId];
  const target = db.perfis[targetId];

  if (!follower) return 'Crie seu perfil primeiro com criarperfilT.';
  if (!target) return 'Usuário alvo não possui perfil TinderT.';
  if (follower.seguindo.includes(targetId)) return 'Você já segue esse usuário.';

  follower.seguindo.push(targetId);
  target.seguidores.push(followerId);
  updateCounters(follower);
  updateCounters(target);

  await salvarPerfil(db);
  return `✅ Agora você segue ${target.nome || target.id}.`;
}

async function rankT() {
  const db = await getDb();
  const ranking = Object.values(db.perfis)
    .sort((a, b) => {
      if (b.totalSeguidores !== a.totalSeguidores) {
        return b.totalSeguidores - a.totalSeguidores;
      }
      return new Date(a.dataCriacao) - new Date(b.dataCriacao);
    })
    .slice(0, 10)
    .map((profile, index) => `${index + 1}. ${profile.nome || profile.id} — ${profile.totalSeguidores} seguidores`);

  return renderMenu({
    title: '🏆 Rank Global TinderT',
    subtitle: 'Top 10 por seguidores',
    items: ranking.length ? ranking : ['Sem perfis cadastrados.'],
  });
}

async function excluirperfilT(ctx) {
  const userId = normalizeId(ctx.sender);
  const action = (ctx.args?.[0] || '').toLowerCase();

  const db = await getDb();
  const profile = db.perfis[userId];
  if (!profile) return 'Você não possui perfil para excluir.';

  if (action !== 'confirmar') {
    return '⚠️ Confirma exclusão com: excluirperfilT confirmar';
  }

  delete db.perfis[userId];

  for (const other of Object.values(db.perfis)) {
    other.seguidores = other.seguidores.filter((id) => id !== userId);
    other.seguindo = other.seguindo.filter((id) => id !== userId);
    updateCounters(other);
  }

  await salvarPerfil(db);
  return '✅ Perfil excluído com sucesso.';
}

async function menutinderT() {
  return renderMenu({
    title: '💘 Menu TinderT',
    subtitle: 'Sistema social global',
    items: [
      'criarperfilT - Criar perfil',
      'perfilT [@usuário] - Ver perfil',
      'editarnomeT <nome> - Editar nome',
      'editaridadeT <idade> - Editar idade',
      'editarestadocivilT <estado> - Editar estado civil',
      'editarbioT <bio> - Editar bio',
      'editarfotoT <url> - Editar foto',
      'seguirT @usuário - Seguir usuário',
      'rankT - Rank global',
      'excluirperfilT - Excluir perfil',
    ],
  });
}

module.exports = {
  name: 'tinderT',
  commands: {
    menutinderT,
    criarperfilT,
    perfilT,
    editarnomeT: (ctx) => editField(ctx, 'nome', 'nome'),
    editaridadeT: (ctx) => editField(ctx, 'idade', 'idade'),
    editarestadocivilT: (ctx) => editField(ctx, 'estadoCivil', 'estado civil'),
    editarbioT: (ctx) => editField(ctx, 'bio', 'bio'),
    editarfotoT: (ctx) => editField(ctx, 'foto', 'foto'),
    seguirT,
    rankT,
    excluirperfilT,
  },
};
