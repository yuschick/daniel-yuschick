import { RichText } from '@portfolio-patterns/RichText';

import { Table } from '@dy/react';

import type { ArticleTableProps } from './ArticleBlock.types';

/** An article's table. The first cell of each row names the row (article D17). */
export const ArticleTable = function ArticleTable({
  table: { head, label, rows },
}: ArticleTableProps) {
  // Two cells of a row can hold the same text, but two columns never share a name
  const columns = head.map((text) => ({ key: JSON.stringify(text), text }));

  return (
    <Table aria-label={label}>
      <Table.Head>
        <Table.Row>
          {columns.map(({ key, text }) => (
            <Table.ColumnHeader key={key}>
              <RichText text={text} />
            </Table.ColumnHeader>
          ))}
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={JSON.stringify(row)}>
            {columns.map(({ key }, index) => {
              const Cell = index === 0 ? Table.RowHeader : Table.Cell;

              return (
                <Cell key={key}>
                  <RichText text={row[index] ?? []} />
                </Cell>
              );
            })}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
};
