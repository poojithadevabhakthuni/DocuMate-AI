import React from 'react'
import './ContentCards.css'
export function TextPanel({title,text}) { return <div className="text-panel"><div className="panel-title"><h3>{title}</h3><span>✦</span></div><div className="panel-content">{text || 'No text available yet.'}</div></div> }
export function Info({title,text}) { return <div className="info-card"><h3>{title}</h3><p>{text || '—'}</p></div> }
