import type { ReactNode } from 'react';
import { classNames } from './class-names';

export interface Column<Row> {
  header: string;
  render: (row: Row) => ReactNode;
  /** Hides the column on small screens. */
  isSecondary?: boolean;
}

interface TableProps<Row> {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
}

function getCellStyle(isSecondary: boolean | undefined): string {
  return classNames(
    'px-2 py-2.5 sm:px-3 first:pl-0 last:pr-0',
    isSecondary && 'hidden lg:table-cell',
  );
}

export function Table<Row>({ caption, columns, rows, getRowKey }: TableProps<Row>) {
  return (
    <div className="overflow-x-auto">
      <table className="agate w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-t-[3px] border-b border-ink">
          <tr data-print="text">
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={classNames('label', getCellStyle(column.isSecondary))}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule border-b border-rule">
          {rows.map((row) => (
            <tr key={getRowKey(row)} data-print="text" className="hover:bg-shade">
              {columns.map((column) => (
                <td key={column.header} className={getCellStyle(column.isSecondary)}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
