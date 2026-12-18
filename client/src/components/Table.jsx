import React from 'react';

const Table = ({ headers = [], data = [], renderRow, className = '', emptyMessage = 'No data available' }) => {
  return (
    <div className={`w-full overflow-x-auto rounded-2xl border border-amber-400/20 ${className}`}>
      <table className="min-w-full divide-y divide-amber-400/15 bg-emerald-950/35">
        <thead className="bg-emerald-950/75">
          <tr>
            {headers.map((header, idx) => (
              <th
                key={idx}
                scope="col"
                className="px-5 py-3.5 text-left text-xs font-bold text-amber-300/85 uppercase tracking-wider"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-amber-400/10">
          {data.length > 0 ? (
            data.map((item, index) => renderRow(item, index))
          ) : (
            <tr>
              <td
                colSpan={headers.length}
                className="px-6 py-10 text-center text-sm text-emerald-200/70 bg-emerald-950/20"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
