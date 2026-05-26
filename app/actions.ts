'use server'
 
import { subscriptions } from '@/lib/subscriptions'
import webpush from 'web-push'
 
 
export async function subscribeUser(sub: PushSubscription) {

  // In a production environment, you would want to store the subscription in a database
  // For example: await db.subscriptions.create({ data: sub })
  return { success: true }
}
 
export async function unsubscribeUser() {
  // In a production environment, you would want to remove the subscription from the database
  // For example: await db.subscriptions.delete({ where: { ... } })
  return { success: true }
}
 
export async function sendNotification(message: string) {
  if (!subscriptions) {
    throw new Error('No subscription available')
  }
 
  try {
    await webpush.sendNotification(
      subscriptions[0],
      JSON.stringify({
        title: 'Test Notification',
        body: message,
        icon: '/icon.png',
      })
    )
    return { success: true }
  } catch (error) {
    console.error('Error sending push notification:', error)
    return { success: false, error: 'Failed to send notification' }
  }
}