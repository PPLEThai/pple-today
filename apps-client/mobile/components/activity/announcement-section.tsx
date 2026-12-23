import { View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { H2 } from '@pple-today/ui/typography'
import { useRouter } from 'expo-router'
import { ArrowRightIcon, MegaphoneIcon } from 'lucide-react-native'

import { AnnouncementCard, AnnouncementCardSkeleton } from '@app/components/announcement'
import { reactQueryClient } from '@app/libs/api-client'

/** ประกาศ on the กิจกรรม tab, old and new. */
export function AnnouncementSection() {
  const router = useRouter()
  const announcementsQuery = reactQueryClient.useQuery('/announcements', {
    query: { limit: 3 },
  })

  const data = announcementsQuery.data?.announcements

  const AnnouncementPreviewList = () => {
    if (announcementsQuery.isLoading || !data) {
      return (
        <View className="my-3 gap-3">
          <AnnouncementCardSkeleton className="w-full" />
          <AnnouncementCardSkeleton className="w-full" />
          <AnnouncementCardSkeleton className="w-full" />
        </View>
      )
    }

    return (
      <View className="my-3 gap-3">
        {data.map((item) => (
          <AnnouncementCard
            className="w-full"
            key={item.id}
            onPress={() => router.navigate(`/announcement/${item.id}`)}
            id={item.id}
            feedId={item.id}
            title={item.title}
            date={item.publishedAt.toString()}
            type={item.type}
          />
        ))}
        {data.length === 0 && (
          <View className="flex flex-col items-center justify-center">
            <Text className="text-base-text-medium font-heading-semibold">ยังไม่มีประกาศ</Text>
          </View>
        )}
      </View>
    )
  }

  return (
    <View className="px-4">
      <View className="flex flex-row justify-between items-center">
        <View className="flex flex-row gap-2 items-center">
          <Icon icon={MegaphoneIcon} size={32} className="text-base-primary-default" />
          <H2 className="text-2xl font-heading-semibold text-base-text-high">ประกาศ</H2>
        </View>
        <View className="min-h-10">
          {data && data.length > 0 && (
            <Button variant="ghost" onPress={() => router.navigate('/announcement')}>
              <Text>ดูเพิ่มเติม</Text>
              <Icon icon={ArrowRightIcon} strokeWidth={2} />
            </Button>
          )}
        </View>
      </View>
      <AnnouncementPreviewList />
    </View>
  )
}
