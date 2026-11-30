import {
  DyvixCommandMenu,
  DYVIX_GLOBAL_ANIMATION,
  DYVIX_GLOBAL_THEME
} from 'dyvix-ui';
import Wrapper from '../Wrapper';
import React from 'react';
import {
  COMMAND_CONFIG_SERIALIZERS,
  normalizeCommands
} from './commandMenuPlaygroundUtils';

const COMMAND_MENU_THEMES = {
  SINGULARITY: DYVIX_GLOBAL_THEME.SINGULARITY,
  INDUSTRIAL: DYVIX_GLOBAL_THEME.INDUSTRIAL,
  EMBER: DYVIX_GLOBAL_THEME.EMBER,
  FROST: DYVIX_GLOBAL_THEME.FROST,
  BLADE: DYVIX_GLOBAL_THEME.BLADE,
  NEON: DYVIX_GLOBAL_THEME.NEON
};

const PLAYGROUND_LAYOUT_OVERRIDES = {
  '--dyvix-command-menu-position': 'relative',
  '--dyvix-command-menu-width': 'min(100%, 640px)',
  '--dyvix-command-menu-height': '320px',
  '--dyvix-command-menu-top': '0px',
  '--dyvix-command-menu-z-index': 1
};

function CommandMenuPreview({
  autoScroll,
  showOnRender,
  commands,
  welcomeMessage,
  ...props
}) {
  const normalizedCommands = React.useMemo(
    () => normalizeCommands(commands),
    [commands]
  );

  return (
    <DyvixCommandMenu
      key={`${showOnRender}-${welcomeMessage}`}
      autoScroll={autoScroll}
      draggable={false}
      showOnRender={showOnRender}
      commands={normalizedCommands}
      welcomeMessage={welcomeMessage}
      overrides={PLAYGROUND_LAYOUT_OVERRIDES}
      {...props}
    />
  );
}

export default function CommandMenuPlayground() {
  const [config, setConfig] = React.useState([
    {
      utility: 'theme',
      type: 'select',
      options: COMMAND_MENU_THEMES,
      current: COMMAND_MENU_THEMES.SINGULARITY,
      format: 'string',
      allowNull: true
    },
    {
      utility: 'animation',
      type: 'select',
      options: DYVIX_GLOBAL_ANIMATION,
      current: DYVIX_GLOBAL_ANIMATION.FADE,
      format: 'string',
      allowNull: true
    },
    {
      utility: 'background',
      type: 'color',
      current: undefined,
      format: 'string'
    },
    {
      utility: 'color',
      type: 'color',
      current: undefined,
      format: 'string'
    },
    {
      utility: 'headerText',
      type: 'text',
      current: 'Playground Console',
      format: 'string'
    },
    {
      utility: 'welcomeMessage',
      type: 'text',
      current: 'Type "help" or "greet" to test the console.',
      format: 'string'
    },
    {
      utility: 'triggerKey',
      type: 'text',
      current: '`',
      format: 'string'
    },
    {
      utility: 'autoScroll',
      type: 'boolean',
      current: true,
      format: 'boolean'
    },
    {
      utility: 'draggable',
      type: 'static',
      current: false,
      format: 'boolean'
    },
    {
      utility: 'showOnRender',
      type: 'boolean',
      current: true,
      format: 'boolean'
    },
    {
      utility: 'commands',
      type: 'config',
      'config-title': 'Edit commands',
      'config-rules': [
        {
          rule: 'name',
          formats: ['string'],
          required: true
        },
        {
          rule: 'description',
          formats: ['string'],
          required: true
        },
        {
          rule: 'usage',
          formats: ['string']
        },
        {
          rule: 'aliases',
          formats: ['string']
        },
        {
          rule: 'output',
          formats: ['string']
        }
      ],
      current: [
        {
          name: 'greet',
          description: 'Prints a greeting',
          usage: 'greet',
          aliases: 'hello, hi',
          output: 'Hello from Dyvix UI!'
        }
      ],
      format: 'object'
    }
  ]);

  return (
    <Wrapper
      componentConfig={config}
      componentCallback={setConfig}
      tag={'DyvixCommandMenu'}
      imports={"import { DyvixCommandMenu } from 'dyvix-ui';"}
      configSerializers={COMMAND_CONFIG_SERIALIZERS}
    >
      <CommandMenuPreview />
    </Wrapper>
  );
}
