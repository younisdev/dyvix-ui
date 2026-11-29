export function normalizeAliases(aliases = '') {
  return aliases
    .split(',')
    .map((alias) => alias.trim())
    .filter(Boolean);
}

export function normalizeCommands(commandConfigs = []) {
  return commandConfigs.map(({ aliases, output, ...command }) => ({
    ...command,
    ...(aliases && { aliases: normalizeAliases(aliases) }),
    execute: () => output || `Executed ${command.name}`
  }));
}

export function serializeCommands(commandConfigs = []) {
  const serializedCommands = commandConfigs.map(
    ({ aliases, output, ...command }) => {
      const normalizedAliases = normalizeAliases(aliases);
      const properties = [
        `    name: ${JSON.stringify(command.name)}`,
        `    description: ${JSON.stringify(command.description)}`
      ];

      if (command.usage) {
        properties.push(`    usage: ${JSON.stringify(command.usage)}`);
      }
      if (normalizedAliases.length > 0) {
        properties.push(`    aliases: ${JSON.stringify(normalizedAliases)}`);
      }
      properties.push(
        `    execute: () => ${JSON.stringify(output || `Executed ${command.name}`)}`
      );

      return `  {\n${properties.join(',\n')}\n  }`;
    }
  );

  return `[\n${serializedCommands.join(',\n')}\n]`;
}

export const COMMAND_CONFIG_SERIALIZERS = {
  commands: serializeCommands
};
