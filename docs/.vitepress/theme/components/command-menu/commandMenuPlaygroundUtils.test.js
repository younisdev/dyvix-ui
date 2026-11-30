import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeCommands,
  serializeCommands
} from './commandMenuPlaygroundUtils.js';

test('normalizeCommands converts aliases and attaches executable output', () => {
  const [command] = normalizeCommands([
    {
      name: 'greet',
      description: 'Prints a greeting',
      aliases: 'hello, hi,,',
      output: 'Hello from Dyvix UI!'
    }
  ]);

  assert.deepEqual(command.aliases, ['hello', 'hi']);
  assert.equal(command.execute(), 'Hello from Dyvix UI!');
  assert.equal('output' in command, false);
});

test('serializeCommands emits executable commands without playground-only fields', () => {
  const serialized = serializeCommands([
    {
      name: 'greet',
      description: 'Prints a greeting',
      usage: 'greet',
      aliases: 'hello, hi',
      output: 'Say "hi"'
    }
  ]);

  assert.match(serialized, /name: "greet"/);
  assert.match(serialized, /aliases: \["hello","hi"\]/);
  assert.match(serialized, /execute: \(\) => "Say \\"hi\\""/);
  assert.doesNotMatch(serialized, /output:/);
});

test('serializeCommands omits empty optional command fields', () => {
  const serialized = serializeCommands([
    {
      name: 'ping',
      description: 'Prints a response',
      aliases: '',
      output: ''
    }
  ]);

  assert.match(serialized, /execute: \(\) => "Executed ping"/);
  assert.doesNotMatch(serialized, /usage:/);
  assert.doesNotMatch(serialized, /aliases:/);
});
