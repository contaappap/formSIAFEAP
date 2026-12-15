import React from 'react'
import brasaoAmapaImg from '../assets/brasao-amapa.webp'

export const BrasaoAmapa = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <img
          src={brasaoAmapaImg}
          alt="Brasão do Estado do Amapá"
          style={{ height: '50px', width: 'auto', display: 'block', objectFit: 'contain' }}
        />
      </div>
      <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#000000', marginTop: '2px', lineHeight: '1.1' }}>
        AMAPÁ
      </div>
      <div style={{ fontSize: '8px', textTransform: 'uppercase', fontWeight: 'bold', color: '#333333', lineHeight: '1.1' }}>
        GOVERNO DO ESTADO
      </div>
    </div>
  )
}

export const LogoSiafe = () => {
  return (
    <div style={{ 
      display: 'inline-flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundColor: '#0d5c96', 
      padding: '4px 10px', 
      borderRadius: '4px',
      boxSizing: 'border-box'
    }}>
      <span style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '19px', fontFamily: 'Arial, sans-serif', lineHeight: '1' }}>Siafe</span>
      <span style={{ color: '#00c2cb', fontWeight: 'bold', fontSize: '19px', fontFamily: 'Arial, sans-serif', marginLeft: '1px', lineHeight: '1' }}>AP</span>
    </div>
  )
}
