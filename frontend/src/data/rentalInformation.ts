// Rental policies supplied by the owner. Keep amounts and contact details in
// one place so both languages show the same business information.
import { serviceAreaLabel } from '@/lib/serviceArea'

export const rentalInformation = {
  documents: ['KTP', 'KK', 'SIM C', 'NPWP'],
  typicalDeposit: 1_000_000,
  freeDeliveryKm: 10,
  serviceArea: serviceAreaLabel,
  address: 'Ruko Union Bumiindah Blok RPR 04, Sukamantri, Kec. Ps. Kemis, Kabupaten Tangerang, Banten 15560, Indonesia',
  openingTime: '08.00',
  closingTime: '22.00',
  phone: '085212003338',
  whatsappUrl: 'https://wa.me/6285212003338',
  lateFeePerHour: 50_000,
} as const
