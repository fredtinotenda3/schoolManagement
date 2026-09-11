const Table = ({
  columns,
  renderRow,
  data,
}: {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: any) => React.ReactNode;
  data: any[];
}) => {
  return (
    <div className="mt-4 overflow-x-auto -mx-4 md:mx-0">
      <table className="w-full border-collapse">
        <thead>
          <tr className="text-left text-xs font-medium uppercase tracking-wide text-ink_text-muted border-b border-hairline">
            {columns.map((col) => (
              <th key={col.accessor} className={`py-2.5 px-4 md:px-2 ${col.className ?? ""}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{data.map((item) => renderRow(item))}</tbody>
      </table>
    </div>
  );
};

export default Table;
