// Datos ficticios compartidos por ambas demos
(function () {
  'use strict';
  const ejemplos = {
    businessName: 'Bodega La Esquina',
    ownerName: 'Elena Vargas',
    sources: {
      Yape: {
        active: true,
        lastEvent: 'Hoy, 14:32'
      },
      Plin: {
        active: true,
        lastEvent: 'Hoy, 14:31'
      }
    },
    avisos: [
      {
        id: 'TP-1042',
        amount: 20,
        sender: 'María López',
        payTime: '14:32',
        receiveTime: '14:32',
        delayed: false,
        channel: 'Yape',
        status: 'Aviso detectado',
        verifiedInWallet: true,
        verifiedBy: 'Elena Vargas (14:32)',
        read: false,
        linkedSaleId: null,
        note: 'Verificado al entregar pedido'
      },
      {
        id: 'TP-1041',
        amount: 20,
        sender: 'Carlos Ruiz',
        payTime: '14:29',
        receiveTime: '14:31',
        delayed: true,
        channel: 'Plin',
        status: 'Aviso detectado',
        verifiedInWallet: false,
        verifiedBy: null,
        read: true,
        linkedSaleId: null,
        note: 'Notificación recibida con 2 min de demora'
      },
      {
        id: 'TP-1040',
        amount: 15,
        sender: 'Ana Torres',
        payTime: '14:29',
        receiveTime: '14:29',
        delayed: false,
        channel: 'Yape',
        status: 'Aviso detectado',
        verifiedInWallet: true,
        verifiedBy: 'Elena Vargas (14:30)',
        read: true,
        linkedSaleId: null,
        note: ''
      },
      {
        id: 'TP-1039',
        amount: null,
        sender: 'No disponible',
        payTime: null,
        receiveTime: '14:27',
        delayed: false,
        channel: 'No disponible',
        status: 'Datos por revisar',
        verifiedInWallet: false,
        verifiedBy: null,
        read: true,
        linkedSaleId: null,
        note: 'Notificación incompleta sin monto legible'
      },
      {
        id: 'TP-1020',
        amount: 35,
        sender: 'Jorge Mendoza',
        payTime: '17:15',
        receiveTime: '17:15',
        delayed: false,
        channel: 'Yape',
        status: 'Aviso detectado',
        verifiedInWallet: true,
        verifiedBy: 'Elena Vargas (17:16)',
        read: true,
        linkedSaleId: null,
        note: 'Jornada anterior cerrada'
      }
    ],
    ventas: [
      {
        id: 'V-01',
        expectedAmount: 25,
        receivedAmount: 20,
        linkedAvisoId: null,
        status: 'Pendiente (Faltan S/ 5.00)',
        time: '14:31',
        note: 'Cliente indicó que completará la diferencia'
      }
    ],
    requests: [
      {
        id: 'REQ-01',
        amount: 45,
        saleRef: 'Mostrador #05 (Transferencia interbancaria)',
        sender: 'Lucía Pérez',
        time: '14:25',
        status: 'pending',
        responseBy: null,
        responseTime: null
      },
      {
        id: 'REQ-02',
        amount: 15,
        saleRef: 'Mostrador #03 (Ana Torres)',
        sender: 'Lucía Pérez',
        time: '14:29',
        status: 'resolved',
        resolutionText: 'Revisado en billetera Yape',
        responseBy: 'Elena Vargas',
        responseTime: '14:30'
      }
    ]
  };
  if (typeof module === 'object' && module.exports) module.exports = ejemplos;
  else window.TarkiPayEjemplos = ejemplos;
})();
