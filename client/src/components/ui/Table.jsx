export function Table({ children, className = "" }) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-outline-variant/80 bg-surface shadow-sm">
      <table className={`w-full border-collapse text-left ${className}`.trim()}>
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children, className = "" }) {
  return (
    <thead
      className={`bg-surface-container-low border-b border-outline-variant/80 ${className}`.trim()}
    >
      {children}
    </thead>
  );
}

export function TableBody({ children, className = "" }) {
  return (
    <tbody className={`divide-y divide-outline-variant/60 ${className}`.trim()}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, interactive = false, className = "" }) {
  return (
    <tr
      className={`${
        interactive
          ? "transition-colors duration-150 hover:bg-surface-container-low/60"
          : ""
      } ${className}`.trim()}
    >
      {children}
    </tr>
  );
}

export function TableHeaderCell({ children, className = "" }) {
  return (
    <th
      scope="col"
      className={`px-4 py-3 text-label-md uppercase tracking-wider text-on-surface-variant ${className}`.trim()}
    >
      {children}
    </th>
  );
}

export function TableCell({ children, mono = false, className = "" }) {
  return (
    <td
      className={`px-4 py-3.5 text-body-md text-on-surface align-middle ${
        mono ? "text-mono-md" : ""
      } ${className}`.trim()}
    >
      {children}
    </td>
  );
}
