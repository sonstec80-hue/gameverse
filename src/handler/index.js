const tinderTModule = require('../modules/tinderT');

const modules = [tinderTModule];

function getCommandRegistry() {
  return modules.reduce((acc, mod) => ({ ...acc, ...mod.commands }), {});
}

async function handleCommand(commandName, ctx) {
  const commands = getCommandRegistry();
  const command = commands[commandName];

  if (!command) {
    return 'Comando não encontrado.';
  }

  return command(ctx);
}

module.exports = {
  modules,
  handleCommand,
  getCommandRegistry,
};
