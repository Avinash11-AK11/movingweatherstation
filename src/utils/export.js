const COLS = [
  'timestamp', 'latitude', 'longitude', 'speed', 'pm25', 'pm10',
  'aqi', 'temperature', 'humidity', 'pressure', 'altitude', 'satellites',
]

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export function exportCsv(rows) {
  const head = COLS.join(',')
  const body = rows
    .map((r) =>
      COLS.map((c) => (c === 'timestamp' ? new Date(r[c]).toISOString() : (r[c] ?? ''))).join(','),
    )
    .join('\n')
  download('airtrail-trip.csv', `${head}\n${body}`, 'text/csv')
}

export function exportJson(rows) {
  download('airtrail-trip.json', JSON.stringify(rows, null, 2), 'application/json')
}