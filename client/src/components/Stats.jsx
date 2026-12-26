export default function Stats({ stats }) {
  return (
    <section className="stats">
      {['Total', 'Applied', 'Interview', 'Rejected', 'Selected'].map((key) => (
        <div className="card" key={key}><b>{stats[key] ?? 0}</b>{key}</div>
      ))}
    </section>
  );
}
