/**
 * In-memory ticket store (Track B).
 * Replace with a database in production.
 */
const tickets = [
  {
    id: 'TICKET-101',
    title: 'Delivery Delay',
    status: 'open',
  },
  {
    id: 'TICKET-102',
    title: 'Wrong Item Received',
    status: 'open',
  },
  {
    id: 'TICKET-103',
    title: 'Payment Not Reflected',
    status: 'in_progress',
  },
  {
    id: 'TICKET-104',
    title: 'Account Access Issue',
    status: 'resolved',
  },
  {
    id: 'TICKET-105',
    title: 'Damaged Package',
    status: 'open',
  },
];

module.exports = tickets;
