const defaultDesign = {
  headerEmoji: '✨',
  line: '─'.repeat(28),
  bullet: '➤',
  sectionEmoji: '📌',
  footerEmoji: '💠',
};

let activeDesign = { ...defaultDesign };

function setDesign(partial = {}) {
  activeDesign = { ...activeDesign, ...partial };
  return activeDesign;
}

function getDesign() {
  return activeDesign;
}

function renderMenu({ title, subtitle, items = [] }) {
  const design = getDesign();
  const lines = [];

  lines.push(`${design.headerEmoji} ${title}`);
  lines.push(design.line);

  if (subtitle) {
    lines.push(`${design.sectionEmoji} ${subtitle}`);
    lines.push(design.line);
  }

  for (const item of items) {
    lines.push(`${design.bullet} ${item}`);
  }

  lines.push(design.line);
  lines.push(`${design.footerEmoji} Use os comandos com sufixo T`);

  return lines.join('\n');
}

module.exports = {
  defaultDesign,
  setDesign,
  getDesign,
  renderMenu,
};
