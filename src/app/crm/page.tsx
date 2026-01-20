"use client"

import React from 'react'

export default function CrmPage() {
  return (
    <div style={{height: '100vh', width: '100%'}}>
      <iframe
        src="http://localhost:8080/"
        title="SuiteCRM"
        style={{border: 0, width: '100%', height: '100%'}}
      />
    </div>
  )
}
