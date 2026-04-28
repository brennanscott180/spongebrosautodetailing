"use client"

import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

interface ProgressBarProps {
  currentStep: number
  totalSteps: number
  steps: string[]
}

export function ProgressBar({ currentStep, totalSteps, steps }: ProgressBarProps) {
  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isCompleted = stepNumber < currentStep
          const isCurrent = stepNumber === currentStep

          return (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all duration-300",
                    isCompleted && "bg-[#00daff] text-[#1a1a1a]",
                    isCurrent && "bg-[#00daff] text-[#1a1a1a] ring-4 ring-[#00daff]/30",
                    !isCompleted && !isCurrent && "bg-[#4a4444] text-white/60"
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
                </div>
                <span
                  className={cn(
                    "mt-2 hidden text-xs font-medium md:block",
                    isCurrent && "text-[#00daff]",
                    !isCurrent && "text-white/60"
                  )}
                >
                  {step}
                </span>
              </div>
              {index < totalSteps - 1 && (
                <div
                  className={cn(
                    "mx-2 h-0.5 flex-1 transition-all duration-300",
                    isCompleted ? "bg-[#00daff]" : "bg-[#4a4444]"
                  )}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
