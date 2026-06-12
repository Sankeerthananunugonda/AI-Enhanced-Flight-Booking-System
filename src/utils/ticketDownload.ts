interface TicketData {
  bookingId: string;
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  departDate: string;
  departTime: string;
  arrivalTime: string;
  duration: string;
  seat: string;
  gate: string;
  boardingTime: string;
  class: string;
  passenger: {
    name: string;
    email: string;
  };
  price: number;
}

export function downloadTicket(ticketData: TicketData, format: 'pdf' | 'print' = 'pdf') {
  const ticketHtml = generateTicketHtml(ticketData);
  
  // Open in new window for printing/saving as PDF
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  
  if (printWindow) {
    printWindow.document.write(ticketHtml);
    printWindow.document.close();
    
    // Auto-trigger print dialog after a short delay
    setTimeout(() => {
      if (format === 'pdf' || format === 'print') {
        printWindow.print();
      }
    }, 500);
  } else {
    alert('Please allow popups to download your ticket');
  }
}

function generateTicketHtml(data: TicketData): string {
  const formattedDate = new Date(data.departDate).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Boarding Pass - ${data.bookingId}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    }

    body {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 40px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .ticket-container {
      background: white;
      width: 100%;
      max-width: 800px;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      display: flex;
      position: relative;
    }

    .ticket-main {
      flex: 1;
      padding: 40px;
      position: relative;
    }

    .ticket-stub {
      width: 220px;
      background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
      color: white;
      padding: 40px 20px;
      position: relative;
      border-left: 2px dashed rgba(255,255,255,0.3);
    }

    /* Perforated edge effect */
    .ticket-container::before {
      content: '';
      position: absolute;
      left: -10px;
      top: 50%;
      width: 20px;
      height: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      transform: translateY(-50%);
      z-index: 2;
    }

    .ticket-container::after {
      content: '';
      position: absolute;
      right: 210px;
      top: 50%;
      width: 20px;
      height: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      transform: translateY(-50%);
      z-index: 2;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #f0f0f0;
    }

    .airline-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .airline-logo {
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
      font-weight: bold;
    }

    .airline-name {
      font-size: 22px;
      font-weight: bold;
      color: #1a1a1a;
    }

    .flight-number {
      color: #666;
      font-size: 14px;
    }

    .boarding-pass-label {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      letter-spacing: 1px;
      text-transform: uppercase;
    }

    .route-section {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 30px;
    }

    .city {
      text-align: center;
      flex: 1;
    }

    .city-code {
      font-size: 42px;
      font-weight: bold;
      color: #1a1a1a;
      letter-spacing: 2px;
    }

    .city-name {
      color: #666;
      font-size: 14px;
      margin-top: 4px;
    }

    .route-line {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      padding: 0 20px;
    }

    .route-line::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 20px;
      right: 20px;
      height: 2px;
      border-top: 2px dashed #d1d5db;
    }

    .plane-icon {
      background: white;
      padding: 0 10px;
      font-size: 24px;
      color: #2563eb;
      position: relative;
      z-index: 1;
    }

    .duration-text {
      font-size: 11px;
      color: #666;
      margin-top: 8px;
      background: white;
      padding: 0 8px;
      position: relative;
      z-index: 1;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin-bottom: 30px;
      padding: 20px;
      background: #f9fafb;
      border-radius: 12px;
    }

    .detail-item {
      text-align: center;
    }

    .detail-label {
      font-size: 10px;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 6px;
      font-weight: 600;
    }

    .detail-value {
      font-size: 16px;
      font-weight: bold;
      color: #1a1a1a;
    }

    .passenger-section {
      padding: 20px;
      background: #f9fafb;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .passenger-info h3 {
      font-size: 11px;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 6px;
      font-weight: 600;
    }

    .passenger-name {
      font-size: 18px;
      font-weight: bold;
      color: #1a1a1a;
    }

    .passenger-email {
      font-size: 12px;
      color: #6b7280;
      margin-top: 2px;
    }

    .barcode {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .barcode-lines {
      display: flex;
      gap: 2px;
      height: 50px;
    }

    .barcode-line {
      width: 2px;
      background: #1a1a1a;
    }

    .barcode-text {
      font-size: 10px;
      color: #6b7280;
      letter-spacing: 2px;
      font-family: monospace;
    }

    /* Stub section */
    .stub-header {
      text-align: center;
      margin-bottom: 30px;
    }

    .stub-title {
      font-size: 14px;
      font-weight: bold;
      letter-spacing: 2px;
      text-transform: uppercase;
      opacity: 0.9;
    }

    .stub-flight {
      font-size: 28px;
      font-weight: bold;
      margin-top: 8px;
    }

    .stub-route {
      display: flex;
      justify-content: space-around;
      margin-bottom: 30px;
      align-items: center;
    }

    .stub-city-code {
      font-size: 24px;
      font-weight: bold;
    }

    .stub-arrow {
      font-size: 18px;
      opacity: 0.7;
    }

    .stub-details {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .stub-detail {
      text-align: center;
    }

    .stub-detail-label {
      font-size: 10px;
      opacity: 0.7;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }

    .stub-detail-value {
      font-size: 16px;
      font-weight: bold;
    }

    .stub-seat {
      background: rgba(255,255,255,0.2);
      padding: 16px;
      border-radius: 12px;
      text-align: center;
      margin-top: 20px;
      border: 2px dashed rgba(255,255,255,0.3);
    }

    .stub-seat-label {
      font-size: 10px;
      opacity: 0.7;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }

    .stub-seat-value {
      font-size: 32px;
      font-weight: bold;
      letter-spacing: 3px;
    }

    .print-button {
      position: fixed;
      top: 20px;
      right: 20px;
      background: white;
      color: #2563eb;
      border: none;
      padding: 12px 24px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }

    .print-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.2);
    }

    .footer-note {
      margin-top: 30px;
      text-align: center;
      color: white;
      font-size: 12px;
      opacity: 0.9;
    }

    @media print {
      body {
        background: white;
        padding: 0;
      }
      .ticket-container {
        box-shadow: none;
        max-width: 100%;
      }
      .print-button {
        display: none;
      }
      .footer-note {
        display: none;
      }
      @page {
        size: landscape;
        margin: 1cm;
      }
    }
  </style>
</head>
<body>
  <button class="print-button" onclick="window.print()">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 9V2h12v7"/>
      <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
      <path d="M6 14h12v8H6z"/>
    </svg>
    Download / Print
  </button>

  <div class="ticket-container">
    <div class="ticket-main">
      <div class="header">
        <div class="airline-info">
          <div class="airline-logo">✈</div>
          <div>
            <div class="airline-name">${data.airline}</div>
            <div class="flight-number">${data.flightNumber}</div>
          </div>
        </div>
        <div class="boarding-pass-label">Boarding Pass</div>
      </div>

      <div class="route-section">
        <div class="city">
          <div class="city-code">${data.fromCode}</div>
          <div class="city-name">${data.from}</div>
        </div>

        <div class="route-line">
          <div class="plane-icon">✈</div>
          <div class="duration-text">${data.duration}</div>
        </div>

        <div class="city">
          <div class="city-code">${data.toCode}</div>
          <div class="city-name">${data.to}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="detail-item">
          <div class="detail-label">Date</div>
          <div class="detail-value">${new Date(data.departDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Departure</div>
          <div class="detail-value">${data.departTime}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Arrival</div>
          <div class="detail-value">${data.arrivalTime}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">Class</div>
          <div class="detail-value">${data.class}</div>
        </div>
      </div>

      <div class="passenger-section">
        <div class="passenger-info">
          <h3>Passenger</h3>
          <div class="passenger-name">${data.passenger.name}</div>
          <div class="passenger-email">${data.passenger.email}</div>
        </div>
        <div class="barcode">
          <div class="barcode-lines">
            ${generateBarcodeLines()}
          </div>
          <div class="barcode-text">${data.bookingId}</div>
        </div>
      </div>
    </div>

    <div class="ticket-stub">
      <div class="stub-header">
        <div class="stub-title">Boarding Pass</div>
        <div class="stub-flight">${data.flightNumber}</div>
      </div>

      <div class="stub-route">
        <div class="stub-city-code">${data.fromCode}</div>
        <div class="stub-arrow">→</div>
        <div class="stub-city-code">${data.toCode}</div>
      </div>

      <div class="stub-details">
        <div class="stub-detail">
          <div class="stub-detail-label">Date</div>
          <div class="stub-detail-value">${new Date(data.departDate).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}</div>
        </div>
        <div class="stub-detail">
          <div class="stub-detail-label">Boarding</div>
          <div class="stub-detail-value">${data.boardingTime}</div>
        </div>
        <div class="stub-detail">
          <div class="stub-detail-label">Gate</div>
          <div class="stub-detail-value">${data.gate}</div>
        </div>
      </div>

      <div class="stub-seat">
        <div class="stub-seat-label">Seat</div>
        <div class="stub-seat-value">${data.seat}</div>
      </div>
    </div>
  </div>

  <div class="footer-note">
    Booking Reference: ${data.bookingId} · ${formattedDate} · AI FlyBook
  </div>

  <script>
    // Auto-close window after printing (optional)
    window.onafterprint = function() {
      // Keep window open so user can review
    };
  </script>
</body>
</html>
  `;
}

function generateBarcodeLines(): string {
  const widths = [2, 1, 3, 1, 2, 1, 4, 1, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 4, 1, 2, 1, 3, 1, 2, 1, 1, 4, 2, 1];
  return widths.map(w => `<div class="barcode-line" style="width: ${w}px;"></div>`).join('');
}

export function generateBookingId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'BK';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function getAirportCode(city: string): string {
  const codes: { [key: string]: string } = {
    'New York': 'JFK',
    'London': 'LHR',
    'Paris': 'CDG',
    'Dubai': 'DXB',
    'Tokyo': 'NRT',
    'Singapore': 'SIN',
    'Mumbai': 'BOM',
    'San Francisco': 'SFO',
    'Boston': 'BOS',
    'Los Angeles': 'LAX',
    'Chicago': 'ORD',
    'Sydney': 'SYD',
    'Toronto': 'YYZ',
    'Amsterdam': 'AMS',
    'Frankfurt': 'FRA',
    'Hong Kong': 'HKG',
    'Bangkok': 'BKK',
    'Rome': 'FCO',
    'Barcelona': 'BCN',
    'Madrid': 'MAD'
  };
  
  // Extract city name without airport code in parentheses
  const cityName = city.split('(')[0].trim();
  return codes[cityName] || cityName.substring(0, 3).toUpperCase();
}

export function calculateBoardingTime(departTime: string): string {
  // Boarding typically starts 45 minutes before departure
  const [timePart, period] = departTime.split(' ');
  const [hours, minutes] = timePart.split(':').map(Number);
  
  let totalMinutes = hours * 60 + minutes - 45;
  let boardingPeriod = period;
  
  if (totalMinutes < 0) {
    totalMinutes += 24 * 60;
  }
  
  let boardingHours = Math.floor(totalMinutes / 60);
  const boardingMinutes = totalMinutes % 60;
  
  // Adjust period
  if (boardingHours < 12 && period === 'PM') {
    boardingPeriod = 'AM';
  } else if (boardingHours >= 12 && period === 'AM') {
    boardingPeriod = 'PM';
  }
  
  if (boardingHours > 12) boardingHours -= 12;
  if (boardingHours === 0) boardingHours = 12;
  
  return `${boardingHours}:${boardingMinutes.toString().padStart(2, '0')} ${boardingPeriod}`;
}

export function generateRandomGate(): string {
  const terminals = ['A', 'B', 'C', 'D', 'E'];
  const terminal = terminals[Math.floor(Math.random() * terminals.length)];
  const gateNumber = Math.floor(Math.random() * 50) + 1;
  return `${terminal}${gateNumber}`;
}
