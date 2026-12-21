import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import {
  DyvixTable,
  DyvixTableBody,
  DyvixTableCell,
  DyvixTableHead,
  DyvixTableHeader,
  DyvixTableRow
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

describe('DyvixTable Test', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders table children', () => {
    render(
      <DyvixTable>
        <DyvixTableHeader>
          <DyvixTableRow>
            <DyvixTableHead>Test Subject 1</DyvixTableHead>
            <DyvixTableHead>Test Subject 2</DyvixTableHead>
            <DyvixTableHead>Test Subject 3</DyvixTableHead>
          </DyvixTableRow>
        </DyvixTableHeader>
        <DyvixTableBody>
          <DyvixTableRow>
            <DyvixTableCell>Test Topic 1 1</DyvixTableCell>
            <DyvixTableCell>Test Topic 1 2</DyvixTableCell>
            <DyvixTableCell>Test Topic 1 3</DyvixTableCell>
          </DyvixTableRow>
          <DyvixTableRow>
            <DyvixTableCell>Test Topic 2 1</DyvixTableCell>
            <DyvixTableCell>Test Topic 2 2</DyvixTableCell>
            <DyvixTableCell>Test Topic 2 3</DyvixTableCell>
          </DyvixTableRow>
        </DyvixTableBody>
      </DyvixTable>
    );

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    const headers = within(table).getAllByRole('columnheader');
    expect(headers).toHaveLength(3);
    expect(headers.map((ele) => ele.textContent)).toEqual([
      'Test Subject 1',
      'Test Subject 2',
      'Test Subject 3'
    ]);

    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);

    const sampleRow = rows[2];

    expect(within(sampleRow!).getByText('Test Topic 2 1')).toBeInTheDocument();
    expect(within(sampleRow!).getByText('Test Topic 2 2')).toBeInTheDocument();
    expect(within(sampleRow!).getByText('Test Topic 2 3')).toBeInTheDocument();
  });

  it.each([
    {
      name: 'columns is not an array',
      columns: undefined as any,
      data: [{ id: 1 }],
      expectedError: 'columns prop must be a valid array.'
    },
    {
      name: 'column entry is missing key',
      columns: [{ label: 'ID' }] as any,
      data: [{ id: 1 }],
      expectedError:
        'All column entries must be objects containing a unique key.'
    },
    {
      name: 'column sortable is not a boolean',
      columns: [{ key: 'id', label: 'ID', sortable: 'yes' }] as any,
      data: [{ id: 1 }],
      expectedError:
        'All column entries must be objects containing a unique key.'
    },
    {
      name: 'column keys contain duplicates',
      columns: [
        { key: 'id', label: 'ID 1' },
        { key: 'id', label: 'ID 2' }
      ],
      data: [{ id: 1 }],
      expectedError: 'The column key "id" must be unique.'
    },
    {
      name: 'data is not an array',
      columns: [{ key: 'id', label: 'ID' }],
      data: undefined as any,
      expectedError:
        'data prop must be a valid array of objects of keys from column prop.'
    },
    {
      name: 'data is empty',
      columns: [{ key: 'id', label: 'ID' }],
      data: [],
      expectedError: 'data prop cannot be empty.'
    },
    {
      name: 'data contains null or non-object row',
      columns: [{ key: 'id', label: 'ID' }],
      data: [null] as any,
      expectedError: 'All data entries must be valid objects.'
    },
    {
      name: 'data keys do not match column keys',
      columns: [{ key: 'id', label: 'ID' }],
      data: [{ key: 1 }] as any,
      expectedError: 'data keys do not match column keys.'
    }
  ])('logs an error when $name', async ({ columns, data, expectedError }) => {
    await expectErrorTransaction(
      <DyvixTable columns={columns} data={data} />,
      expectedError
    );
  });

  it('renders table using config-driven mode', async () => {
    render(
      <DyvixTable
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'name', label: 'Name' }
        ]}
        data={[
          { id: 2, name: 'Lion' },
          { id: 1, name: 'Wolf' },
          { id: 3, name: 'Deer' }
        ]}
      />
    );

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    const headers = await within(table).findAllByRole('columnheader');
    expect(headers).toHaveLength(2);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID', 'Name']);

    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(4);

    const sampleRow = rows[1];
    expect(within(sampleRow!).getByText('2')).toBeInTheDocument();
    expect(within(sampleRow!).getByText('Lion')).toBeInTheDocument();
  });
  const getBodyRowTexts = (table: HTMLTableElement) => {
    return within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) =>
        within(row)
          .getAllByRole('cell')
          .map((cell) => cell.textContent)
      );
  };
  it('renders table and sort it using config-driven mode', async () => {
    const user = userEvent.setup();
    render(
      <DyvixTable
        columns={[
          { key: 'id', label: 'ID', sortable: true },
          { key: 'name', label: 'Name' }
        ]}
        data={[
          { id: 2, name: 'Lion' },
          { id: 1, name: 'Wolf' },
          { id: 3, name: 'Deer' }
        ]}
      />
    );

    const table = screen.getByRole('table') as HTMLTableElement;
    expect(table).toBeInTheDocument();

    const headers = await within(table).findAllByRole('columnheader');
    expect(headers).toHaveLength(2);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ↕', 'Name']);

    const sortHeader = headers.find(
      (ele) =>
        ele.textContent === 'ID ↕' && ele.classList.contains('table-sortable')
    ) as HTMLElement;

    expect(sortHeader).toBeDefined();

    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(4);

    // Intial order
    expect(getBodyRowTexts(table)).toEqual([
      ['2', 'Lion'],
      ['1', 'Wolf'],
      ['3', 'Deer']
    ]);

    const sortedRecords = [
      ['1', 'Wolf'],
      ['2', 'Lion'],
      ['3', 'Deer']
    ];

    // ASC Mode
    await user.click(sortHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ▲', 'Name']);
    expect(getBodyRowTexts(table)).toEqual(sortedRecords);

    // DESC Mode
    await user.click(sortHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ▼', 'Name']);
    expect(getBodyRowTexts(table)).toEqual([...sortedRecords].reverse());

    // Reversed back to intial mode
    await user.click(sortHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ↕', 'Name']);
    expect(getBodyRowTexts(table)).toEqual([
      ['2', 'Lion'],
      ['1', 'Wolf'],
      ['3', 'Deer']
    ]);
  });

  it('multi-sort config-driven mode', async () => {
    const user = userEvent.setup();
    render(
      <DyvixTable
        columns={[
          { key: 'id', label: 'ID', sortable: true },
          { key: 'name', label: 'Name', sortable: true }
        ]}
        data={[
          { id: 1, name: 'Wolf' },
          { id: 2, name: 'Lion' },
          { id: 1, name: 'Bear' },
          { id: 2, name: 'Antelope' }
        ]}
      />
    );

    const table = screen.getByRole('table') as HTMLTableElement;
    expect(table).toBeInTheDocument();

    const headers = await within(table).findAllByRole('columnheader');
    expect(headers).toHaveLength(2);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ↕', 'Name ↕']);

    const idHeader = headers.find((ele) =>
      ele.textContent?.startsWith('ID')
    ) as HTMLElement;
    const nameHeader = headers.find((ele) =>
      ele.textContent?.startsWith('Name')
    ) as HTMLElement;

    expect(idHeader).toBeDefined();
    expect(nameHeader).toBeDefined();

    // Initial order
    expect(getBodyRowTexts(table)).toEqual([
      ['1', 'Wolf'],
      ['2', 'Lion'],
      ['1', 'Bear'],
      ['2', 'Antelope']
    ]);

    // 1. Sort by ID asc -> ties stay in original order
    await user.click(idHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ▲', 'Name ↕']);
    expect(getBodyRowTexts(table)).toEqual([
      ['1', 'Wolf'],
      ['1', 'Bear'],
      ['2', 'Lion'],
      ['2', 'Antelope']
    ]);

    // 2. Also sort by Name asc -> breaks ties alphabetically
    await user.click(nameHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ▲', 'Name ▲']);
    expect(getBodyRowTexts(table)).toEqual([
      ['1', 'Bear'],
      ['1', 'Wolf'],
      ['2', 'Antelope'],
      ['2', 'Lion']
    ]);

    // 3. Flip Name to desc -> reverses tie-breaker within each ID group
    await user.click(nameHeader);
    expect(headers.map((ele) => ele.textContent)).toEqual(['ID ▲', 'Name ▼']);
    expect(getBodyRowTexts(table)).toEqual([
      ['1', 'Wolf'],
      ['1', 'Bear'],
      ['2', 'Lion'],
      ['2', 'Antelope']
    ]);
  });

  it('applies background, color, and CSS variable overrides to wrapper', async () => {
    render(
      <DyvixTable
        columns={[{ key: 'id', label: 'ID' }]}
        data={[{ id: 2 }]}
        background="#111827"
        color="#f9fafb"
        overrides={{ '--dyvix-table-border-radius': '8px' }}
      />
    );

    await waitFor(() => {
      const wrapper = screen.getByRole('table').parentElement;

      expect(wrapper).toHaveStyle({
        '--dyvix-table-bg': '#111827',
        '--dyvix-table-color': '#f9fafb',
        '--dyvix-table-border-radius': '8px'
      });
    });
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <DyvixTable>
        <DyvixTableHeader>
          <DyvixTableRow>
            <DyvixTableHead>Test Subject 1</DyvixTableHead>
            <DyvixTableHead>Test Subject 2</DyvixTableHead>
            <DyvixTableHead>Test Subject 3</DyvixTableHead>
          </DyvixTableRow>
        </DyvixTableHeader>
        <DyvixTableBody>
          <DyvixTableRow>
            <DyvixTableCell>Test Topic 1 1</DyvixTableCell>
            <DyvixTableCell>Test Topic 1 2</DyvixTableCell>
            <DyvixTableCell>Test Topic 1 3</DyvixTableCell>
          </DyvixTableRow>
          <DyvixTableRow>
            <DyvixTableCell>Test Topic 2 1</DyvixTableCell>
            <DyvixTableCell>Test Topic 2 2</DyvixTableCell>
            <DyvixTableCell>Test Topic 2 3</DyvixTableCell>
          </DyvixTableRow>
        </DyvixTableBody>
      </DyvixTable>
    );

    const table = container.querySelector(
      '.dyvix-table-wrapper'
    ) as HTMLElement;

    const results = await axe(table);
    expect(results).toHaveNoViolations();
  });
});
