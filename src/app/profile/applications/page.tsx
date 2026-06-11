import { redirect } from 'next/navigation'

export default function ApplicationsPage() {
  redirect('/profile?tab=applications')
}
