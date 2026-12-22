import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.14 as const,
};

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  y = 22,
  duration = 0.62,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  staggerDelay?: number;
  delayChildren?: number;
}

export function StaggerGroup({
  children,
  className,
  staggerDelay = 0.09,
  delayChildren = 0.04,
  ...rest
}: StaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  y?: number;
}

export function StaggerItem({ children, className, y = 24 }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.6,
            ease: EDITORIAL_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function useFinePointer() {
  const [isFine, setIsFine] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isFine;
}

interface MagneticLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
  strength?: number;
}

export function MagneticLink({
  children,
  className = "",
  strength = 0.24,
  onMouseMove,
  onMouseLeave,
  ...rest
}: MagneticLinkProps) {
  const prefersReducedMotion = useReducedMotion();
  const isFinePointer = useFinePointer();
  const ref = useRef<HTMLAnchorElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const enableMagnetic = !prefersReducedMotion && isFinePointer;

  function handleMove(e: MouseEvent<HTMLAnchorElement>) {
    onMouseMove?.(e);
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    const maxShift = 7;
    rawX.set(Math.max(-maxShift, Math.min(maxShift, offsetX * strength)));
    rawY.set(Math.max(-maxShift, Math.min(maxShift, offsetY * strength)));
  }

  function handleLeave(e: MouseEvent<HTMLAnchorElement>) {
    onMouseLeave?.(e);
    rawX.set(0);
    rawY.set(0);
  }

  if (prefersReducedMotion) {
    return (
      <a className={className} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <motion.a
      ref={ref}
      style={enableMagnetic ? { x, y } : undefined}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      {...(rest as HTMLMotionProps<"a">)}
    >
      {children}
    </motion.a>
  );
}

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = "",
  strength = 0.24,
  disabled,
  onMouseMove,
  onMouseLeave,
  ...rest
}: MagneticButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const isFinePointer = useFinePointer();
  const ref = useRef<HTMLButtonElement | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const enableMagnetic = !prefersReducedMotion && isFinePointer && !disabled;

  function handleMove(e: MouseEvent<HTMLButtonElement>) {
    onMouseMove?.(e);
    if (!enableMagnetic || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    const maxShift = 7;
    rawX.set(Math.max(-maxShift, Math.min(maxShift, offsetX * strength)));
    rawY.set(Math.max(-maxShift, Math.min(maxShift, offsetY * strength)));
  }

  function handleLeave(e: MouseEvent<HTMLButtonElement>) {
    onMouseLeave?.(e);
    rawX.set(0);
    rawY.set(0);
  }

  if (prefersReducedMotion) {
    return (
      <button className={className} disabled={disabled} {...rest}>
        {children}
      </button>
    );
  }

  return (
    <motion.button
      ref={ref}
      style={enableMagnetic ? { x, y } : undefined}
      whileHover={disabled ? undefined : { y: -2, scale: 1.02 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      disabled={disabled}
      className={className}
      {...(rest as HTMLMotionProps<"button">)}
    >
      {children}
    </motion.button>
  );
}

interface AnimatedCounterProps {
  to: number;
  from?: number;
  durationMs?: number;
  padTo?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({
  to,
  from = 0,
  durationMs = 900,
  padTo = 0,
  prefix = "",
  suffix = "",
  className = "",
}: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(prefersReducedMotion ? to : from);

  useEffect(() => {
    if (prefersReducedMotion) {
      setValue(to);
      return;
    }
    if (!isInView) return;

    let frameId = 0;
    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setValue(current);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setValue(to);
      }
    }

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isInView, from, to, durationMs, prefersReducedMotion]);

  const formatted = padTo > 0 ? String(value).padStart(padTo, "0") : String(value);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
