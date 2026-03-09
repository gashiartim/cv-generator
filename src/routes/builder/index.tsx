import { redirect, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/builder/')({
  beforeLoad: () => {
    throw redirect({
      to: '/builder/personal',
    })
  },
})
