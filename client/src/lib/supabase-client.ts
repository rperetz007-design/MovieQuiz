import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fbkfrodvdwrlgofcioju.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZia2Zyb2R2ZHdybGdvZmNpb2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE4NDY5NjgsImV4cCI6MjA2NzQyMjk2OH0.OLZ_016-8aAN_vYFyZvArK8xD6uTvZzHRbMI97nKlow'

export const supabase = createClient(supabaseUrl, supabaseKey)