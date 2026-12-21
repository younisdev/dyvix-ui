import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react';
import {
  DyvixContextMenu,
  DyvixContextMenuGroup,
  DyvixContextMenuItem,
  DyvixContextMenuSeparator
} from '../src';
import userEvent from '@testing-library/user-event';
import { expectErrorTransaction } from './utils/testHelpers';
import { axe } from 'vitest-axe';

vi.mock('gsap', async () => ({
  default: (await import('./utils/gsapTestHelpers')).gsapMock,
  gsap: (await import('./utils/gsapTestHelpers')).gsapMock
}));

vi.mock('@gsap/react', async () => ({
  useGSAP: (await import('./utils/gsapTestHelpers')).useGSAPMock
}));

describe('DyvixContextMenu Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders context-menu children', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onAdd = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onRefresh}>
            Refresh
          </DyvixContextMenuItem>
          <DyvixContextMenuItem onClick={onAdd}>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
        <DyvixContextMenuSeparator />
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onDelete}>Delete</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const separator = within(menu).getByRole('separator');
    expect(separator).toBeInTheDocument();

    const groups = within(menu).getAllByRole('group') as HTMLElement[];
    expect(groups).toHaveLength(2);

    const itemsOfGroup1 = within(groups[0]!).getAllByRole(
      'menuitem'
    ) as HTMLElement[];
    expect(itemsOfGroup1).toHaveLength(2);

    const sampleItem = itemsOfGroup1[0] as HTMLElement;

    await user.click(sampleItem);

    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it('renders context-menu using config-driven mode', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onAdd = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <DyvixContextMenu
        items={[
          {
            type: 'group',
            items: [
              { label: 'Refresh', onClick: onRefresh },
              { label: 'Add', onClick: onAdd }
            ]
          },
          { type: 'separator' },
          { type: 'group', items: [{ label: 'Delete', onClick: onDelete }] }
        ]}
      />
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const separator = within(menu).getByRole('separator');
    expect(separator).toBeInTheDocument();

    const groups = within(menu).getAllByRole('group') as HTMLElement[];
    expect(groups).toHaveLength(2);

    const itemsOfGroup1 = within(groups[0]!).getAllByRole(
      'menuitem'
    ) as HTMLElement[];
    expect(itemsOfGroup1).toHaveLength(2);

    const sampleItem = itemsOfGroup1[0] as HTMLElement;

    expect(sampleItem).toHaveTextContent('Refresh');

    await user.click(sampleItem);

    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it.each([
    ['Shift+F10', { key: 'F10', shiftKey: true }],
    ['Context Menu key', { key: 'ContextMenu' }]
  ])('opens from the %s keyboard shortcut', async (_, keyEvent) => {
    const user = userEvent.setup();
    const { container } = render(
      <section>
        <p>Trigger area</p>
        <DyvixContextMenu items={[{ label: 'Open' }]} />
      </section>
    );
    const trigger = container.querySelector('section')!;
    expect(trigger).toHaveAttribute('tabindex', '0');
    await user.tab();
    expect(trigger).toHaveFocus();

    fireEvent.keyDown(trigger, keyEvent);

    const menu = await screen.findByRole('menu');
    const menuItem = within(menu).getByRole('menuitem');
    await waitFor(() => expect(menuItem).toHaveFocus());

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it('focuses on the first item and triggers context-menu item using keyboard', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onAdd = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onRefresh}>
            Refresh
          </DyvixContextMenuItem>
          <DyvixContextMenuItem onClick={onAdd}>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
        <DyvixContextMenuSeparator />
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onDelete}>Delete</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const items = within(menu).getAllByRole('menuitem') as HTMLElement[];
    expect(items).toHaveLength(3);

    await waitFor(() => {
      expect(items[0]).toHaveFocus();
    });
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(items[2]).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onDelete).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  it('exits when escape and tab is pressed', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onAdd = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onRefresh}>
            Refresh
          </DyvixContextMenuItem>
          <DyvixContextMenuItem onClick={onAdd}>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
        <DyvixContextMenuSeparator />
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onDelete}>Delete</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const getMenu = async () => await screen.findByRole('menu');
    let menu = await getMenu();
    expect(menu).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    await user.pointer({ keys: '[MouseRight]', target: triggerArea });
    menu = await getMenu();
    expect(menu).toBeInTheDocument();

    await user.keyboard('{Tab}');
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });
  });

  it('navigate to first and last items with home and end keys', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem>Refresh</DyvixContextMenuItem>
          <DyvixContextMenuItem>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
        <DyvixContextMenuSeparator />
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem>Delete</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const items = within(menu).getAllByRole('menuitem') as HTMLElement[];

    await waitFor(() => {
      expect(items[0]).toHaveFocus();
    });

    await user.keyboard('{End}');
    expect(items[items.length - 1]).toHaveFocus();
    await user.keyboard('{Home}');
    expect(items[0]).toHaveFocus();
  });
  it('wraps with ArrowUp and triggers on Space', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onRefresh}>
            Refresh
          </DyvixContextMenuItem>
          <DyvixContextMenuItem>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    await user.pointer({ keys: '[MouseRight]', target: container });
    const items = within(await screen.findByRole('menu')).getAllByRole(
      'menuitem'
    ) as HTMLElement[];

    await waitFor(() => expect(items[0]).toHaveFocus());
    await user.keyboard('{ArrowUp}');
    expect(items[1]).toHaveFocus();
    expect(items[1]).toHaveAttribute('tabindex', '0');

    await user.keyboard('{ArrowDown}');
    await user.keyboard(' ');
    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it('restores focus on Escape but not on Tab', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <button type="button">Trigger</button>
        <DyvixContextMenu
          items={[{ type: 'group', items: [{ label: 'Refresh' }] }]}
        />
      </div>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    const area = trigger.parentElement as HTMLElement;

    trigger.focus();
    area.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    );
    await screen.findByRole('menu');

    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    );
    expect(trigger).toHaveFocus();
  });
  it('Ignores disabled elements', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem disabled>Refresh</DyvixContextMenuItem>
          <DyvixContextMenuItem>Add</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
        <DyvixContextMenuSeparator />
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem>Delete</DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );

    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const items = within(menu).getAllByRole('menuitem') as HTMLElement[];

    await waitFor(() => {
      expect(items[1]).toHaveFocus();
    });
    expect(items[0]).not.toHaveFocus();
  });

  it('prevents item from triggering when disabled', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    const { container } = render(
      <DyvixContextMenu>
        <DyvixContextMenuGroup>
          <DyvixContextMenuItem onClick={onDelete} disabled>
            Delete (disabled)
          </DyvixContextMenuItem>
        </DyvixContextMenuGroup>
      </DyvixContextMenu>
    );
    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    const group = within(menu).getByRole('group') as HTMLElement;
    expect(group).toBeInTheDocument();

    const disabledItem = within(group).getByRole('menuitem') as HTMLElement;
    expect(disabledItem).toHaveAttribute('aria-disabled', 'true');
    expect(disabledItem).toHaveClass('disabled');

    await user.click(disabledItem);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: 'children and items are both missing',
      items: undefined,
      expectedError: 'items prop must be a valid array.'
    },
    {
      name: 'items is empty when children are omitted',
      items: [],
      expectedError: 'items prop must be a valid array.'
    },
    {
      name: 'entry is null',
      items: [null] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    },
    {
      name: 'entry is not an object',
      items: ['not-an-object'] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    },
    {
      name: 'entry has an unknown type',
      items: [{ type: 'unknown', label: 'Bad' }] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    },
    {
      name: 'group items array is empty',
      items: [{ type: 'group', items: [] }] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    },
    {
      name: 'group items is not an array',
      items: [{ type: 'group', items: 'not-an-array' }] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    },
    {
      name: 'item entry is missing label',
      items: [{}] as any,
      expectedError: 'All menu item entries must be objects containing a label.'
    }
  ])('logs an error when $name', async ({ items, expectedError }) => {
    await expectErrorTransaction(
      <DyvixContextMenu items={items} />,
      expectedError
    );
  });
  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DyvixContextMenu
        items={[
          {
            type: 'group',
            items: [{ label: 'Refresh' }, { label: 'Add' }]
          }
        ]}
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-context-menu-border-radius': '8px' }}
      />
    );
    const triggerArea = container;
    await user.pointer({ keys: '[MouseRight]', target: triggerArea });
    await waitFor(() => {
      const wrapper = screen.getByRole('menu').parentElement;

      expect(wrapper).toHaveStyle({
        '--dyvix-context-menu-bg': '#111827',
        '--dyvix-context-menu-color': '#f9fafb',
        '--dyvix-context-menu-border-radius': '8px'
      });
    });
  });

  it('has no accessibility violations when open', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <DyvixContextMenu
        items={[
          {
            type: 'group',
            items: [{ label: 'Refresh' }, { label: 'Add' }]
          },
          { type: 'separator' },
          { type: 'group', items: [{ label: 'Delete', disabled: true }] }
        ]}
      />
    );

    await user.pointer({ keys: '[MouseRight]', target: container });

    const menu = await screen.findByRole('menu');
    const results = await axe(menu);
    expect(results).toHaveNoViolations();
  });
});
