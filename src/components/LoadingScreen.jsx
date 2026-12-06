import React, { useEffect, useState } from 'react';
import ShapeBlur from './ui/ShapeBlur';
import TrueFocus from './ui/TrueFocus';
import WeaveLogo from './WeaveLogo';
import Label from './ui/Label';

export default function LoadingScreen({ durationMs = 4000, onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-cream text-ocean flex flex-col items-center justify-center p-8 gap-6"
      role="status"
      aria-label="Loading Weave Care"
    >
      <div className="w-64 h-40 sm:w-72 sm:h-44 relative">
        <ShapeBlur
          src="/weave-mark.svg"
          size={0.72}
          fill={true}
          color="#52705A"
          blur={16}
          lensSize={0.32}
          lensSoftness={0.7}
          chroma={0.25}
          idle={true}
        >
          <div className="flex flex-col items-center pointer-events-none select-none">
            <WeaveLogo size={42} className="text-weave" />
          </div>
        </ShapeBlur>
      </div>

      <div className="text-ocean">
        <TrueFocus
          sentence="Weave Care"
          manualMode={false}
          focusStyle="brackets"
          easing="smooth"
          order="sequential"
          blurAmount={4}
          focusScale={1}
          unfocusedOpacity={0.75}
          borderColor="#52705A"
          glowColor="transparent"
          cornerSize={14}
          borderWidth={3}
          animationDuration={0.45}
          pauseBetweenAnimations={0.85}
        />
      </div>

      <Label className="text-ocean/80">Care, working together.</Label>
    </div>
  );
}
