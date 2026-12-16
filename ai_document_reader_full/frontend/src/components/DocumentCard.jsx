import React from 'react'
import './DocumentCard.css'
export default function DocumentCard({ d, selected, selectDoc, remove, t }) {
  return (<div role="button" tabIndex={0} className={`document-card ${selected?.id===d.id?'chosen-doc':''}`} key={d.id} onClick={()=>selectDoc(d.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')selectDoc(d.id)}}><div className={`file-icon ${d.file_type==='pdf'?'pdf':'image'}`}>{d.file_type==='pdf'?'PDF':'IMG'}</div><div className="document-card-copy"><strong title={d.original_filename}>{d.original_filename}</strong><span>{new Date(d.created_at).toLocaleDateString()}</span><small className={`doc-status ${d.status}`}>{t[d.status]||d.status}</small></div><button className="delete-doc" title={t.delete} onClick={e=>{e.stopPropagation();remove(d.id)}}>×</button></div>)
}
