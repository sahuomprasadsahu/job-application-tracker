export default function ApplicationCard({ item, onEdit, onDelete, onStatus, onDownload, onReplace }) {
  return (
    <article className="card">
      <h3>{item.companyName} · {item.jobRole}</h3>
      <p>{item.location || 'Location not set'} · Applied {item.appliedDate.slice(0, 10)}</p>
      {item.jobUrl && <p><a href={item.jobUrl} target="_blank" rel="noreferrer">Job posting</a></p>}
      {item.notes && <p>{item.notes}</p>}
      <p>Resume: {item.resume ? <button className="link" onClick={() => onDownload(item)}>{item.resume.originalName}</button> : 'none'}</p>
      <div className="actions">
        <select value={item.status} onChange={(e) => onStatus(item._id, e.target.value)}>
          {['Applied', 'Interview', 'Rejected', 'Selected'].map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="file">{item.resume ? 'Replace resume' : 'Upload resume'}
          <input type="file" accept=".pdf,.docx" hidden
            onChange={(e) => { if (e.target.files[0]) onReplace(item._id, e.target.files[0]); e.target.value = ''; }} />
        </label>
        <button onClick={() => onEdit(item)}>Edit</button>
        <button className="danger" onClick={() => onDelete(item)}>Delete</button>
      </div>
    </article>
  );
}
