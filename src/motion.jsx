import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

// Editorial easing — gentle, expensive-feeling deceleration.
const EASE = [0.22, 1, 0.36, 1];
const OFFSET = 28;

// Directional blur-in reveal driven by viewport entry.
// Ported from the 21st.dev "Scroll Animation" pattern, restyled for vanilla CSS.
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.6,
  amount = 0.3,
  as = "div",
  className,
  ...rest
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;

  if (reduce) {
    const Plain = as;
    return (
      <Plain className={className} {...rest}>
        {children}
      </Plain>
    );
  }

  const axis = direction === "left" || direction === "right" ? "x" : "y";
  const sign = direction === "right" || direction === "down" ? 1 : -1;

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, filter: "blur(10px)", [axis]: sign * OFFSET }}
      whileInView={{ opacity: 1, filter: "blur(0px)", [axis]: 0 }}
      viewport={{ once: true, amount, margin: "0px 0px -80px 0px" }}
      transition={{ duration, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Variants for items inside a RevealGroup. Each child inherits the parent's
// staggered "show" trigger instead of observing the viewport on its own.
export const revealItem = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: EASE },
  },
};

// Stagger container. Children should be <Item> (or any motion element using
// `revealItem`/custom variants).
export function RevealGroup({
  children,
  stagger = 0.09,
  delayChildren = 0,
  amount = 0.2,
  as = "div",
  className,
  ...rest
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;

  if (reduce) {
    const Plain = as;
    return (
      <Plain className={className} {...rest}>
        {children}
      </Plain>
    );
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount, margin: "0px 0px -80px 0px" }}
      variants={{
        show: { transition: { staggerChildren: stagger, delayChildren } },
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// A single staggered child for use inside RevealGroup.
export function Item({
  children,
  variants = revealItem,
  as = "div",
  className,
  ...rest
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] ?? motion.div;

  if (reduce) {
    const Plain = as;
    return (
      <Plain className={className} {...rest}>
        {children}
      </Plain>
    );
  }

  return (
    <Tag className={className} variants={variants} {...rest}>
      {children}
    </Tag>
  );
}

// Flatten rich React content (strings + <strong>) into spaced word tokens,
// preserving which words were emphasised.
function tokenize(node, bold = false, out = []) {
  if (node == null || node === false || node === true) return out;
  if (typeof node === "string" || typeof node === "number") {
    String(node)
      .split(/\s+/)
      .forEach((word) => {
        if (word) out.push({ word, bold });
      });
    return out;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => tokenize(child, bold, out));
    return out;
  }
  if (node.props) {
    const strong = node.type === "strong";
    tokenize(node.props.children, bold || strong, out);
  }
  return out;
}

// Scroll-linked word-by-word reveal (21st.dev "Text Reveal" pattern),
// adapted to keep inline <strong> emphasis and our editorial palette.
export function WordReveal({ children, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "start 0.45"],
  });
  const tokens = tokenize(children);

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {children}
      </p>
    );
  }

  return (
    <p
      ref={ref}
      className={className}
      style={{ display: "flex", flexWrap: "wrap" }}
    >
      {tokens.map((tk, i) => {
        const start = i / tokens.length;
        const end = start + 1 / tokens.length;
        return (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[start, end]}
            bold={tk.bold}
          >
            {tk.word}
          </Word>
        );
      })}
    </p>
  );
}

function Word({ children, progress, range, bold }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return (
    <motion.span
      style={{
        opacity,
        marginRight: "0.3em",
        fontWeight: bold ? 600 : undefined,
        color: bold ? "var(--color-on-surface)" : undefined,
      }}
    >
      {children}
    </motion.span>
  );
}
