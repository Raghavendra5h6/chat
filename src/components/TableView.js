import React from 'react';

function TableView({ data }) {
  if (!data || data.length === 0) {
    return null;
  }

  // Get all unique keys from all objects
  const allKeys = [...new Set(data.flatMap(obj => Object.keys(obj)))];
  // Filter out 'id' key for display
  const displayKeys = allKeys.filter(key => key !== 'id');

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-300 dark:border-gray-600">
      <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-600">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            {displayKeys.map((key) => (
              <th
                key={key}
                className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider"
              >
                {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-700 divide-y divide-gray-200 dark:divide-gray-600">
          {data.map((row, index) => (
            <tr key={row.id || index} className="hover:bg-gray-50 dark:hover:bg-gray-600">
              {displayKeys.map((key) => (
                <td
                  key={key}
                  className="px-4 py-3 text-sm text-gray-800 dark:text-gray-200"
                >
                  {row[key] !== undefined && row[key] !== null
                    ? String(row[key])
                    : '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TableView;





