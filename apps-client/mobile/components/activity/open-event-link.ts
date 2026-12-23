import { toast } from '@pple-today/ui/toast'

import { openableWebUrl } from '@app/utils/activity-home'
import { openUrl } from '@app/utils/link'

/**
 * Opens a link an organizer wrote (a map, a meeting, the description), http(s)
 * only. Neither the link nor the error is logged: for an online event it can be
 * a meeting link.
 */
export async function openEventLink(link: string | null) {
  try {
    const url = openableWebUrl(link)
    if (!url) throw new Error('Not a web link')
    await openUrl(url)
  } catch {
    toast.error({ text1: 'เปิดลิงก์ไม่สำเร็จ' })
  }
}
