import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'https://skgkaiinnkshqnayvgpd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrZ2thaWlubmtzaHFuYXl2Z3BkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1Mzg3ODE3MSwiZXhwIjoyMDY5NDU0MTcxfQ.eZp9yA0YKhYyKm5-syVY4KlSnpPjIgcI-axx-V-Sklk'
)
