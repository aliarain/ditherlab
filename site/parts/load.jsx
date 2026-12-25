'use client'
import { useEffect } from 'react'

const parts = {
  scene: () => import('dheet/ui/scene'), text: () => import('dheet/ui/text'), select: () => import('dheet/ui/select'), tabs: () => import('dheet/ui/tabs'), date: () => import('dheet/ui/date'),
  shader: () => import('dheet/ui/shader'),
  button: () => import('dheet/ui/button'), area: () => import('dheet/ui/area'), globe: () => import('dheet/ui/globe'), cat: () => import('dheet/ui/cat'), moon: () => import('dheet/ui/moon'),
}
/** Loads components after hydration, so they do not touch markup that React still has to match. <Load parts="scene text" /> */
export default function Load({ parts: names }) {
  useEffect(() => { for (const n of names.split(' ')) parts[n]() }, [names])
  return null
}
