"use client"

import { useEffect, useState } from "react"

interface Bubble {
  id: number
  size: number
  left: number
  delay: number
  duration: number
  opacity: number
}

export function BubblesBackground() {
  const [bubbles, setBubbles] = useState<Bubble[]>([])

  useEffect(() => {
    const generatedBubbles: Bubble[] = []
    for (let i = 0; i < 25; i++) {
      generatedBubbles.push({
        id: i,
        size: Math.random() * 60 + 20,
        left: Math.random() * 100,
        delay: Math.random() * 10,
        duration: Math.random() * 10 + 10,
        opacity: Math.random() * 0.3 + 0.1,
      })
    }
    setBubbles(generatedBubbles)
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="absolute rounded-full"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.left}%`,
            bottom: "-100px",
            background: `radial-gradient(circle at 30% 30%, rgba(0, 218, 255, ${bubble.opacity + 0.2}), rgba(0, 218, 255, ${bubble.opacity * 0.5}))`,
            boxShadow: `inset -2px -2px 4px rgba(0, 0, 0, 0.2), inset 2px 2px 4px rgba(255, 255, 255, 0.3)`,
            animation: `bubbleRise ${bubble.duration}s ease-in-out ${bubble.delay}s infinite`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes bubbleRise {
          0% {
            transform: translateY(0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-120vh) scale(0.8);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
