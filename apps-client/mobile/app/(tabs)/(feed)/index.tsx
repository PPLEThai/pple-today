import * as React from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { ExtractBodyResponse } from '@pple-today/api-client'
import { Avatar, AvatarImage } from '@pple-today/ui/avatar'
import { BottomSheetModal, BottomSheetScrollView } from '@pple-today/ui/bottom-sheet/index'
import { Button } from '@pple-today/ui/button'
import { FormItem, FormLabel, FormMessage } from '@pple-today/ui/form'
import { Icon } from '@pple-today/ui/icon'
import { Skeleton } from '@pple-today/ui/skeleton'
import { Slide, SlideIndicators, SlideItem, SlideScrollView } from '@pple-today/ui/slide'
import { Text } from '@pple-today/ui/text'
import { toast } from '@pple-today/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@pple-today/ui/toggle-group'
import { H2, H3 } from '@pple-today/ui/typography'
import { useForm } from '@tanstack/react-form'
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import {
  ArrowRightIcon,
  BellIcon,
  CirclePlusIcon,
  LucideIcon,
  MegaphoneIcon,
  RadioTowerIcon,
  SearchIcon,
  TicketIcon,
} from 'lucide-react-native'
import { z } from 'zod/v4'

import type {
  ApplicationApiSchema,
  GetBannersResponse,
  GetMyFeedResponse,
  ListCursorResponse,
} from '@api/backoffice/app'
import PPLEIcon from '@app/assets/pple-icon.svg'
import { HomeTicket, useHomeTicket } from '@app/components/activity/home-ticket'
import { UserAddressInfoSection } from '@app/components/address-info'
import { AnnouncementCard, AnnouncementCardSkeleton } from '@app/components/announcement'
import { ElectionCard } from '@app/components/election/election-card'
import { FeedFooter, FeedRefreshControl } from '@app/components/feed'
import { FeedCard } from '@app/components/feed/feed-card'
import { TopicSuggestion } from '@app/components/feed/topic-card'
import { UserSuggestion } from '@app/components/feed/user-card'
import { useTabBarScrollInsets } from '@app/components/glass-tab-bar'
import {
  Pager,
  PagerContent,
  PagerContentView,
  PagerHeader,
  PagerHeaderOnly,
  PagerRef,
  PagerScrollViewProps,
  PagerTabBar,
  PagerTabBarItem,
  PagerTabBarItemIndicator,
} from '@app/components/pager-with-header'
import { SafeAreaLayout } from '@app/components/safe-area-layout'
import { useRefreshActivities } from '@app/libs/activity'
import { fetchClient, reactQueryClient } from '@app/libs/api-client'
import { useAuthMe, useSession } from '@app/libs/auth'
import { useScrollContext } from '@app/libs/scroll-context'
import { createImageUrl } from '@app/utils/image'
import { convertBannerToLink, openLink } from '@app/utils/link'

import { useBottomTabOnPress } from '../_layout'

export default function FeedPage() {
  const ref = React.useRef<PagerRef>(null)
  useBottomTabOnPress(() => {
    ref.current?.scrollToTop()
  })
  return (
    <SafeAreaLayout>
      <Pager ref={ref}>
        <PagerHeader>
          <PagerHeaderOnly>
            <MainHeader />
            <View className="flex flex-col w-full bg-base-bg-white">
              <BannerSection />
              <EventSection />
              <UserAddressInfoSection className="pt-4" />
            </View>
            <View className="px-4 bg-base-bg-white flex flex-row items-start pt-6">
              <H2 className="text-3xl font-heading-bold text-base-text-high">ประชาชนวันนี้</H2>
            </View>
          </PagerHeaderOnly>
          <PagerTabBar>
            <SelectTopicButton />
            <PagerTabBarItem index={0}>สำหรับคุณ</PagerTabBarItem>
            <PagerTopicTabBarItems />
            <PagerTabBarItemIndicator />
          </PagerTabBar>
        </PagerHeader>
        <PagerContents />
      </Pager>
    </SafeAreaLayout>
  )
}

function PagerContents() {
  const session = useSession()
  const followTopicsQuery = reactQueryClient.useQuery('/topics/follows', {}, { enabled: !!session })
  return (
    <PagerContentView>
      <View key={0}>
        <PagerContent index={0}>{(props) => <FeedContent {...props} />}</PagerContent>
      </View>
      {session && (
        <View key={1}>
          <PagerContent index={1}>{(props) => <FeedFollowingContent {...props} />}</PagerContent>
        </View>
      )}
      {followTopicsQuery.data
        ? followTopicsQuery.data.map((topic, index) => (
            <View key={index + 2}>
              <PagerContent index={index + 2}>
                {(props) => <FeedTopicContent {...props} topicId={topic.id} />}
              </PagerContent>
            </View>
          ))
        : null}
    </PagerContentView>
  )
}

function MainHeader() {
  const router = useRouter()
  const authMe = useAuthMe()
  const headings = authMe.data
    ? { welcome: 'ยินดีต้อนรับ', title: authMe.data.name }
    : { welcome: 'ยินดีต้อนรับสู่', title: 'PPLE Today' }
  const session = useSession()
  const unreadNotificationCountQuery = reactQueryClient.useQuery(
    '/notifications/unread-count',
    {},
    { enabled: !!session }
  )
  return (
    <View className="w-full px-4 pt-4 pb-2 flex flex-row justify-between gap-2 bg-base-bg-white border-b border-base-outline-default ">
      <View className="flex flex-row items-center gap-3 flex-1">
        <Pressable
          className="w-10 h-10 flex flex-col items-center justify-center"
          aria-label="Profile"
          onPress={() => {
            router.navigate('/profile')
          }}
        >
          {authMe.data?.profileImage ? (
            <Avatar alt={authMe.data.name ?? ''} className="size-10 rounded-full">
              <AvatarImage
                source={{
                  uri: createImageUrl(authMe.data.profileImage, { width: 40, height: 40 }),
                }}
              />
            </Avatar>
          ) : (
            <PPLEIcon width={35} height={30} />
          )}
        </Pressable>
        <View className="flex flex-col flex-1">
          <View className="flex-1 pr-4">
            <Text className="font-heading-regular text-xs">{headings.welcome}</Text>
            <Text className="font-heading-bold text-2xl text-base-primary-default line-clamp-1">
              {headings.title}
            </Text>
          </View>
        </View>
      </View>
      <View className="flex flex-row gap-4">
        {session && (
          <Button
            variant="secondary"
            size="icon"
            aria-label="Notifications"
            className="relative"
            onPress={() => {
              router.navigate('/notification')
            }}
          >
            {unreadNotificationCountQuery.data?.unreadCount ? (
              <View className="absolute -top-1 -right-2 min-w-[16px] h-4 rounded-full bg-system-danger-default px-1.5 flex items-center justify-center z-10">
                <Text className="text-white font-heading-bold text-xs">
                  {unreadNotificationCountQuery.data.unreadCount > 99
                    ? '99+'
                    : unreadNotificationCountQuery.data.unreadCount}
                </Text>
              </View>
            ) : null}
            <Icon icon={BellIcon} size={20} className="fill-base-secondary-default" />
          </Button>
        )}
        {session && (
          <Button
            variant="secondary"
            size="icon"
            aria-label="Search"
            onPress={() => {
              router.navigate('/search')
            }}
          >
            <Icon icon={SearchIcon} size={20} className="text-base-secondary-default" />
          </Button>
        )}
      </View>
    </View>
  )
}

const PLACEHOLDER_BANNERS: GetBannersResponse = [
  {
    id: '1',
    imageUrl: '',
    destination: '',
    navigation: 'EXTERNAL_BROWSER',
  },
  {
    id: '2',
    imageUrl: '',
    destination: '',
    navigation: 'EXTERNAL_BROWSER',
  },
]

function BannerSection() {
  const bannersQuery = reactQueryClient.useQuery('/banners', {})
  // Loading : assuming that there are usually 2 or more banners
  const banners = bannersQuery.data ?? PLACEHOLDER_BANNERS
  React.useEffect(() => {
    if (bannersQuery.error) {
      console.error('Banner Query Error', bannersQuery.error)
    }
  }, [bannersQuery.error])
  if (banners.length === 0) return null
  return (
    <Slide
      isLoading={bannersQuery.isLoading}
      count={banners.length}
      itemWidth={320}
      gap={8}
      paddingHorizontal={16}
      className="w-full pt-2"
    >
      <SlideScrollView>
        {banners.map((banner) => (
          <Banner key={banner.id} banner={banner} />
        ))}
      </SlideScrollView>
      <SlideIndicators />
    </Slide>
  )
}

function Banner({ banner }: { banner: GetBannersResponse[number] }) {
  const onPress = () => {
    openLink(convertBannerToLink(banner))
  }
  const opacity = useSharedValue(1)
  const scale = useSharedValue(1)
  const disabled =
    banner.navigation === 'EXTERNAL_BROWSER'
      ? !banner.destination
      : banner.navigation === 'MINI_APP'
        ? !banner.slug
        : !banner.inAppId || !banner.inAppType
  const fadeIn = () => {
    if (disabled) return
    opacity.value = withTiming(0.9, { duration: 150 })
    scale.value = withTiming(0.98, { duration: 150 })
  }
  const fadeOut = () => {
    if (disabled) return
    opacity.value = withTiming(1, { duration: 150 })
    scale.value = withTiming(1, { duration: 150 })
  }

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }))

  return (
    <SlideItem key={banner.id}>
      <Pressable onPressIn={fadeIn} onPressOut={fadeOut} onPress={onPress} disabled={disabled}>
        <Animated.View
          style={animatedStyle}
          className="bg-base-bg-light rounded-xl overflow-hidden"
        >
          <Image
            // alt={props.item.description}
            source={createImageUrl(banner.imageUrl, { width: 320, height: 180 })}
            // placeholder={{ blurhash }}
            style={{ width: 320, height: 180 }}
            contentFit="cover"
            transition={300}
          />
        </Animated.View>
      </Pressable>
    </SlideItem>
  )
}

// const blurhash =
//   '|rF?hV%2WCj[ayj[a|j[az_NaeWBj@ayfRayfQfQM{M|azj[azf6fQfQfQIpWXofj[ayj[j[fQayWCoeoeaya}j[ayfQa{oLj?j[WVj[ayayj[fQoff7azayj[ayj[j[ayofayayayj[fQj[ayayj[ayfjj[j[ayjuayj['

function EventSection() {
  const session = useSession()
  const electionsQuery = reactQueryClient.useQuery(
    '/elections',
    { query: { in: 'OFFICIAL' } },
    { enabled: !!session }
  )
  const elections = electionsQuery.data || []
  const ticket = useHomeTicket()
  if (!ticket && elections.length === 0) {
    return null
  }
  return (
    <View className="flex flex-col gap-4 pt-4">
      {ticket && (
        <View className="flex flex-col gap-2">
          <EventHeading icon={TicketIcon} title="กิจกรรมวันนี้ของคุณ" />
          <View className="w-full px-4">
            <HomeTicket state={ticket} />
          </View>
        </View>
      )}
      {elections.length > 0 && (
        <View className="flex flex-col items-center justify-center gap-2">
          <EventHeading icon={RadioTowerIcon} title="การเลือกตั้งของคุณ" />
          <Slide
            isLoading={electionsQuery.isLoading}
            count={elections.length}
            itemWidth="container"
            gap={8}
            paddingHorizontal={16}
          >
            <SlideScrollView>
              {elections.map((election) => (
                <SlideItem key={election.id} className="flex flex-row items-stretch">
                  <ElectionCard election={election} />
                </SlideItem>
              ))}
            </SlideScrollView>
            <SlideIndicators />
          </Slide>
        </View>
      )}
    </View>
  )
}

function EventHeading({ icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <View className="flex flex-row gap-2 justify-start items-center w-full px-4">
      <Icon icon={icon} size={24} className="text-base-primary-default" />
      <H2 className="text-xl font-heading-bold text-base-text-high">{title}</H2>
    </View>
  )
}

function PagerTopicTabBarItems() {
  const session = useSession()
  const followTopicsQuery = reactQueryClient.useQuery('/topics/follows', {}, { enabled: !!session })
  return (
    <>
      {session && <PagerTabBarItem index={1}>กำลังติดตาม</PagerTabBarItem>}
      {followTopicsQuery.data?.map((topic, index) => (
        <PagerTabBarItem index={2 + index} key={2 + index}>
          {topic.name}
        </PagerTabBarItem>
      ))}
    </>
  )
}

function SelectTopicButton() {
  const bottomSheetModalRef = React.useRef<BottomSheetModal>(null)
  const router = useRouter()
  const session = useSession()
  const onOpen = () => {
    if (!session) {
      router.navigate('/profile')
      return
    }
    bottomSheetModalRef.current?.present()
  }
  const onClose = () => {
    bottomSheetModalRef.current?.dismiss()
  }
  return (
    <>
      <Button
        variant="ghost"
        aria-label="เลือกหัวข้อ"
        className="mb-px"
        size="icon"
        onPress={onOpen}
      >
        <Icon
          icon={CirclePlusIcon}
          strokeWidth={1}
          className="text-base-secondary-default"
          size={24}
        />
      </Button>
      <SelectTopicForm ref={bottomSheetModalRef} onClose={onClose} />
    </>
  )
}

const formSchema = z.object({
  topicIds: z.array(z.string()),
})

const SelectTopicForm = (props: {
  onClose: () => void
  ref: React.RefObject<BottomSheetModal | null>
}) => {
  const listTopicQuery = reactQueryClient.useQuery('/topics/list', {})
  const followingTopicsQuery = reactQueryClient.useQuery('/topics/follows', {})
  const followManyTopicsMutation = reactQueryClient.useMutation('put', '/topics/follows', {})
  const queryClient = useQueryClient()
  const form = useForm({
    defaultValues: {
      topicIds: followingTopicsQuery.data?.map((topic) => topic.id) ?? [],
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      followManyTopicsMutation.mutateAsync(
        { body: { topicIds: value.topicIds } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: reactQueryClient.getQueryKey('/topics/follows'),
            })
            queryClient.invalidateQueries({
              queryKey: reactQueryClient.getQueryKey('/profile/me'),
            })
            props.onClose()
          },
          onError: (error) => {
            console.error('Follow topic error:', error)
            toast.error({ text1: 'เกิดข้อผิดพลาดบางอย่าง' })
          },
        }
      )
    },
  })
  React.useEffect(() => {
    if (followingTopicsQuery.data) {
      form.setFieldValue(
        'topicIds',
        followingTopicsQuery.data.map((topic) => topic.id)
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followingTopicsQuery.data])
  const onSkip = () => {
    props.onClose()
  }
  const footerComponent = React.useCallback(() => {
    return (
      <View className="flex flex-col gap-2 px-4 py-2 bg-base-bg-white pb-safe">
        <form.Subscribe selector={(state) => [state.isSubmitting]}>
          {([isSubmitting]) => (
            <Button
              onPress={form.handleSubmit}
              disabled={isSubmitting || followManyTopicsMutation.isPending}
            >
              <Text>ตกลง</Text>
            </Button>
          )}
        </form.Subscribe>
        <Button variant="ghost" onPress={onSkip} disabled={followManyTopicsMutation.isPending}>
          <Text>ยกเลิก</Text>
        </Button>
      </View>
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followManyTopicsMutation.isPending])
  return (
    <BottomSheetModal ref={props.ref} maxDynamicContentSize={500} footerComponent={footerComponent}>
      <BottomSheetScrollView>
        <View className="flex flex-col gap-1 p-4 pb-0">
          <Text className="text-2xl font-heading-bold">เลือกหัวข้อที่สนใจ</Text>
          <Text className="text-sm font-heading-regular text-base-text-medium">
            เลือกหัวข้อสำหรับเพิ่มลงบนหน้าแรก
          </Text>
        </View>
        <form.Field name="topicIds">
          {(field) => (
            <FormItem field={field} className="p-4">
              <FormLabel style={[StyleSheet.absoluteFill, { opacity: 0, pointerEvents: 'none' }]}>
                หัวข้อ
              </FormLabel>
              <ToggleGroup
                type="multiple"
                value={field.state.value}
                variant="outline"
                onValueChange={(value) => {
                  field.handleChange(value!)
                }}
                className="bg-base-bg-light rounded-lg border border-base-outline-default flex flex-row flex-wrap gap-2 justify-start p-2"
              >
                {listTopicQuery.isLoading || !listTopicQuery.data ? (
                  <TopicSkeleton />
                ) : listTopicQuery.data.length === 0 ? (
                  <View className="w-full items-center justify-center py-14">
                    <Text className="text-base-text-placeholder font-heading-semibold">
                      ยังไม่มีหัวข้อ
                    </Text>
                  </View>
                ) : (
                  listTopicQuery.data?.map((tag) => {
                    return (
                      <ToggleGroupItem key={tag.id} value={tag.id}>
                        <Text>{tag.name}</Text>
                      </ToggleGroupItem>
                    )
                  })
                )}
              </ToggleGroup>
              <FormMessage />
            </FormItem>
          )}
        </form.Field>
      </BottomSheetScrollView>
    </BottomSheetModal>
  )
}

const TopicSkeleton = () => {
  return (
    <>
      <Skeleton className="rounded-full h-10 w-20" />
      <Skeleton className="rounded-full h-10 w-16" />
      <Skeleton className="rounded-full h-10 w-18" />
      <Skeleton className="rounded-full h-10 w-16" />
      <Skeleton className="rounded-full h-10 w-20" />
      <Skeleton className="rounded-full h-10 w-24" />
      <Skeleton className="rounded-full h-10 w-20" />
      <Skeleton className="rounded-full h-10 w-24" />
      <Skeleton className="rounded-full h-10 w-24" />
      <Skeleton className="rounded-full h-10 w-20" />
      <Skeleton className="rounded-full h-10 w-16" />
      <Skeleton className="rounded-full h-10 w-18" />
      <Skeleton className="rounded-full h-10 w-16" />
    </>
  )
}

function FeedFollowingContent(props: PagerScrollViewProps) {
  const tabBarInsets = useTabBarScrollInsets()
  const { headerHeight, scrollElRef, onLayout } = props

  const feedInfiniteQuery = useInfiniteQuery({
    queryKey: reactQueryClient.getQueryKey('/feed/following'),
    queryFn: async ({ pageParam }) => {
      const response = await fetchClient('/feed/following', {
        query: { cursor: pageParam, limit: LIMIT },
      })
      if (response.error) {
        throw response.error
      }
      return response.data
    },
    initialPageParam: '',
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.cursor.next === null) {
        return undefined
      }
      return lastPage.meta.cursor.next
    },
  })
  React.useEffect(() => {
    if (feedInfiniteQuery.error) {
      console.error('Error fetching feed:', JSON.stringify(feedInfiniteQuery.error))
    }
  }, [feedInfiniteQuery.error])

  const onEndReached = React.useCallback(() => {
    if (!feedInfiniteQuery.isFetching && feedInfiniteQuery.hasNextPage) {
      feedInfiniteQuery.fetchNextPage()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedInfiniteQuery.isFetching, feedInfiniteQuery.hasNextPage, feedInfiniteQuery.fetchNextPage])

  type GetMyFeedResponse = ExtractBodyResponse<ApplicationApiSchema, 'get', '/feed/me'>
  const data = React.useMemo((): GetMyFeedResponse['items'] => {
    if (!feedInfiniteQuery.data) return []
    return feedInfiniteQuery.data.pages.flatMap((page) => page.items)
  }, [feedInfiniteQuery.data])

  const scrollContext = useScrollContext()
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event, ctx) => {
      'worklet'
      scrollContext?.onScroll?.(event, ctx)
    },
  })

  const queryClient = useQueryClient()
  const refreshActivities = useRefreshActivities()
  const onRefresh = React.useCallback(async () => {
    // Not awaited: PPLE Act must not hold the feed's refresh.
    void refreshActivities()
    await Promise.all([
      queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/feed/following'),
      }),
      queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/notifications/unread-count'),
      }),
      queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/banners') }),
    ])
    await feedInfiniteQuery.refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, refreshActivities, feedInfiniteQuery.refetch])

  const renderFeedItem = React.useCallback(
    ({ item }: { item: GetMyFeedResponse['items'][number]; index: number }) => {
      return <FeedCard key={item.id} feedItem={item} className="mt-4 mx-4" />
    },
    []
  )

  return (
    <Animated.FlatList
      {...tabBarInsets}
      ref={scrollElRef}
      onScroll={scrollHandler}
      refreshControl={<FeedRefreshControl headerHeight={headerHeight} onRefresh={onRefresh} />}
      data={data}
      className="flex-1"
      contentContainerClassName="py-4 flex flex-col bg-base-bg-default flex-grow"
      contentContainerStyle={{ paddingTop: headerHeight }}
      ListFooterComponent={<FeedFooter queryResult={feedInfiniteQuery} className="mt-4 mx-4" />}
      onEndReachedThreshold={1}
      onEndReached={onEndReached}
      renderItem={renderFeedItem}
      showsVerticalScrollIndicator={false}
      onLayout={onLayout}
    />
  )
}

// Ref: https://github.com/LegendApp/legend-list/blob/f515e6a7d85ec6b23df6ca0836be2a25f41ba476/src/integrations/reanimated.tsx#L55
// type TypedMemo = <T extends React.ComponentType<any>>(
//   Component: T,
//   propsAreEqual?: (
//     prevProps: Readonly<React.JSXElementConstructor<T>>,
//     nextProps: Readonly<React.JSXElementConstructor<T>>
//   ) => boolean
// ) => T & { displayName?: string }
// const typedMemo = React.memo as TypedMemo

// type AnimatedFlashListDefinition = <ItemT>(
//   props: FlashListProps<ItemT> & { ref?: React.Ref<FlashListRef<ItemT>> }
// ) => React.ReactElement | null
// const AnimatedFlashListComponent = Animated.createAnimatedComponent(
//   FlashList
// ) as AnimatedFlashListDefinition
// export const AnimatedFlashList = typedMemo(
//   React.forwardRef(function AnimatedFlashList<ItemT>(
//     props: FlashListProps<ItemT>,
//     ref: React.Ref<FlashListRef<ItemT>>
//   ) {
//     return <AnimatedFlashListComponent ref={ref} {...props} />
//   })
// ) as AnimatedFlashListDefinition

const LIMIT = 10
function FeedContent(props: PagerScrollViewProps) {
  const tabBarInsets = useTabBarScrollInsets()
  const { headerHeight, scrollElRef, onLayout } = props

  type MyFeedItem = GetMyFeedResponse['items'][number] | { type: 'SUGGESTION' }
  const feedInfiniteQuery = useInfiniteQuery({
    queryKey: reactQueryClient.getQueryKey('/feed/me'),
    queryFn: async ({ pageParam }): Promise<ListCursorResponse<MyFeedItem>> => {
      const response = await fetchClient('/feed/me', {
        query: { cursor: pageParam, limit: LIMIT },
      })
      if (response.error) {
        throw response.error
      }
      if (pageParam === '') {
        // insert suggestion after first 2 posts
        const newItems: MyFeedItem[] = [...response.data.items]
        newItems.splice(2, 0, { type: 'SUGGESTION' })

        return {
          items: newItems,
          meta: response.data.meta,
        }
      }
      return response.data
    },
    initialPageParam: '',
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.cursor.next === null) {
        return undefined
      }
      return lastPage.meta.cursor.next
    },
  })
  React.useEffect(() => {
    if (feedInfiniteQuery.error) {
      console.error('Error fetching feed:', JSON.stringify(feedInfiniteQuery.error))
    }
  }, [feedInfiniteQuery.error])

  const onEndReached = React.useCallback(() => {
    if (!feedInfiniteQuery.isFetching && feedInfiniteQuery.hasNextPage) {
      feedInfiniteQuery.fetchNextPage()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedInfiniteQuery.isFetching, feedInfiniteQuery.hasNextPage, feedInfiniteQuery.fetchNextPage])

  const data = React.useMemo((): MyFeedItem[] => {
    if (!feedInfiniteQuery.data) return []
    return feedInfiniteQuery.data.pages.flatMap((page) => page.items)
  }, [feedInfiniteQuery.data])

  const scrollContext = useScrollContext()
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event, ctx) => {
      'worklet'
      scrollContext?.onScroll?.(event, ctx)
    },
  })

  const queryClient = useQueryClient()
  const refreshActivities = useRefreshActivities()
  const onRefresh = React.useCallback(async () => {
    // Not awaited: PPLE Act must not hold the feed's refresh.
    void refreshActivities()
    // invalidate all 'get' queries
    queryClient.invalidateQueries({ queryKey: reactQueryClient.getKey('get') })
    await Promise.all([
      queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/feed/me') }),
      queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/announcements') }),
      queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/notifications/unread-count'),
      }),
      queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/banners') }),
    ])
    await feedInfiniteQuery.refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, refreshActivities, feedInfiniteQuery.refetch])

  const renderFeedItem = React.useCallback(({ item }: { item: MyFeedItem; index: number }) => {
    if (item.type === 'SUGGESTION') {
      return (
        <>
          <UserSuggestion />
          <TopicSuggestion />
        </>
      )
    }
    return <FeedCard key={item.id} feedItem={item} className="mt-4 mx-4" />
  }, [])

  return (
    <Animated.FlatList
      {...tabBarInsets}
      ref={scrollElRef}
      onScroll={scrollHandler}
      refreshControl={<FeedRefreshControl headerHeight={headerHeight} onRefresh={onRefresh} />}
      data={data}
      className="flex-1"
      contentContainerClassName="py-4 flex flex-col bg-base-bg-default flex-grow"
      contentContainerStyle={{ paddingTop: headerHeight }}
      ListHeaderComponent={<AnnouncementSection />}
      ListFooterComponent={<FeedFooter queryResult={feedInfiniteQuery} className="mt-4 mx-4" />}
      onEndReachedThreshold={1}
      onEndReached={onEndReached}
      renderItem={renderFeedItem}
      showsVerticalScrollIndicator={false}
      onLayout={onLayout}
    />
  )
}

interface FeedTopicContentProps extends PagerScrollViewProps {
  topicId: string
}

function FeedTopicContent(props: FeedTopicContentProps) {
  const tabBarInsets = useTabBarScrollInsets()
  const { headerHeight, scrollElRef, topicId, onLayout } = props

  const feedInfiniteQuery = useInfiniteQuery({
    queryKey: reactQueryClient.getQueryKey('/feed/topic', { query: { topicId } }),
    queryFn: async ({ pageParam }) => {
      const response = await fetchClient('/feed/topic', {
        query: { cursor: pageParam, limit: LIMIT, topicId },
      })
      if (response.error) {
        throw response.error
      }
      return response.data
    },
    initialPageParam: '',
    getNextPageParam: (lastPage) => {
      if (lastPage.meta.cursor.next === null) {
        return undefined
      }
      return lastPage.meta.cursor.next
    },
  })
  React.useEffect(() => {
    if (feedInfiniteQuery.error) {
      console.error('Error fetching feed:', JSON.stringify(feedInfiniteQuery.error))
    }
  }, [feedInfiniteQuery.error])

  const onEndReached = React.useCallback(() => {
    if (!feedInfiniteQuery.isFetching && feedInfiniteQuery.hasNextPage) {
      feedInfiniteQuery.fetchNextPage()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedInfiniteQuery.isFetching, feedInfiniteQuery.hasNextPage, feedInfiniteQuery.fetchNextPage])

  type GetMyFeedResponse = ExtractBodyResponse<ApplicationApiSchema, 'get', '/feed/me'>
  const data = React.useMemo((): GetMyFeedResponse['items'] => {
    if (!feedInfiniteQuery.data) return []
    return feedInfiniteQuery.data.pages.flatMap((page) => page.items)
  }, [feedInfiniteQuery.data])

  const scrollContext = useScrollContext()
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event, ctx) => {
      'worklet'
      scrollContext?.onScroll?.(event, ctx)
    },
  })

  const queryClient = useQueryClient()
  const refreshActivities = useRefreshActivities()
  const onRefresh = React.useCallback(async () => {
    // Not awaited: PPLE Act must not hold the feed's refresh.
    void refreshActivities()
    await Promise.all([
      queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/feed/topic', { query: { topicId } }),
      }),
      queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/notifications/unread-count'),
      }),
      queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/banners') }),
    ])
    await feedInfiniteQuery.refetch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, refreshActivities, topicId, feedInfiniteQuery.refetch])

  const renderFeedItem = React.useCallback(
    ({ item }: { item: GetMyFeedResponse['items'][number]; index: number }) => {
      return <FeedCard key={item.id} feedItem={item} className="mt-4 mx-4" />
    },
    []
  )

  return (
    <Animated.FlatList
      {...tabBarInsets}
      ref={scrollElRef}
      onScroll={scrollHandler}
      refreshControl={<FeedRefreshControl headerHeight={headerHeight} onRefresh={onRefresh} />}
      data={data}
      className="flex-1"
      contentContainerClassName="py-4 flex flex-col bg-base-bg-default flex-grow"
      contentContainerStyle={{ paddingTop: headerHeight }}
      ListFooterComponent={<FeedFooter queryResult={feedInfiniteQuery} className="mt-4 mx-4" />}
      onEndReachedThreshold={1}
      onEndReached={onEndReached}
      renderItem={renderFeedItem}
      showsVerticalScrollIndicator={false}
      onLayout={onLayout}
    />
  )
}

function AnnouncementSection() {
  const announcementsQuery = reactQueryClient.useQuery('/announcements', {
    query: { limit: 5 },
  })
  const router = useRouter()

  if (announcementsQuery.isLoading) {
    return (
      <View className="flex flex-col">
        <View className="flex flex-row pt-4 px-4 pb-3 justify-between">
          <View className="flex flex-row items-center gap-2">
            <Icon
              icon={MegaphoneIcon}
              className="color-base-primary-default"
              width={32}
              height={32}
            />
            <H3 className="text-base-text-high font-heading-semibold text-2xl">ประกาศ</H3>
          </View>
          <View className="min-h-10 bg-base-bg-default rounded-lg" />
        </View>
        <Slide count={3} itemWidth={320} gap={8} paddingHorizontal={16} isLoading>
          <SlideScrollView>
            <SlideItem>
              <AnnouncementCardSkeleton />
            </SlideItem>
            <SlideItem>
              <AnnouncementCardSkeleton />
            </SlideItem>
            <SlideItem>
              <AnnouncementCardSkeleton />
            </SlideItem>
          </SlideScrollView>
          <SlideIndicators />
        </Slide>
      </View>
    )
  }

  if (!announcementsQuery.data) return null
  const announcements = announcementsQuery.data.announcements
  if (announcements.length === 0) return null
  return (
    <View className="flex flex-col">
      <View className="flex flex-row pt-4 px-4 pb-3 justify-between">
        <View className="flex flex-row items-center gap-2">
          <Icon
            icon={MegaphoneIcon}
            className="color-base-primary-default"
            width={32}
            height={32}
          />
          <H3 className="text-base-text-high font-heading-semibold text-2xl">ประกาศ</H3>
        </View>
        <Button variant="ghost" onPress={() => router.navigate('/announcement')}>
          <Text>ดูเพิ่มเติม</Text>
          <Icon icon={ArrowRightIcon} strokeWidth={2} />
        </Button>
      </View>
      <Slide count={announcements.length} itemWidth={320} gap={8} paddingHorizontal={16}>
        <SlideScrollView>
          {announcements.map((announcement) => (
            <SlideItem key={announcement.id}>
              <AnnouncementCard
                id={announcement.id}
                onPress={() => router.navigate(`/announcement/${announcement.id}`)}
                feedId={announcement.id}
                title={announcement.title}
                date={announcement.publishedAt.toString()}
                type={announcement.type}
              />
            </SlideItem>
          ))}
        </SlideScrollView>
        <SlideIndicators />
      </Slide>
    </View>
  )
}
