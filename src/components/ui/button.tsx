import { cva, type VariantProps } from "class-variance-authority";
import { CircleNotch } from "@phosphor-icons/react/ssr";

/** 링크에도 같은 모양이 필요하면 `<Link className={buttonVariants()}>`를 쓴다. */
export const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-control border px-4 text-[15px] font-semibold hover:brightness-96 active:scale-97 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[18px] [&_svg]:flex-none",
  {
    variants: {
      variant: {
        primary: "border-accent bg-accent text-accent-ink",
        tonal: "border-transparent bg-accent-soft text-accent",
        outline: "border-control-line bg-surface text-ink",
        danger: "border-danger bg-danger text-danger-ink",
        dangerOutline: "border-danger bg-surface text-danger",
      },
      size: {
        md: "min-h-12",
        lg: "min-h-14 text-[17px]",
      },
      wide: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: { variant: "outline", size: "md", wide: false },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** 저장 중: 비활성 + 회전 아이콘 + "저장 중…" */
    pending?: boolean;
  };

export function Button({
  variant,
  size,
  wide,
  pending = false,
  disabled,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      className={buttonVariants({ variant, size, wide, className })}
      {...props}
    >
      {pending ? (
        <>
          <CircleNotch weight="bold" aria-hidden className="animate-spin" />
          저장 중…
        </>
      ) : (
        children
      )}
    </button>
  );
}

export const iconButtonClass =
  "inline-grid size-12 flex-none place-items-center rounded-control text-xl hover:bg-surface-2 active:scale-97 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-5";

/** 아이콘만 있는 버튼. 이름이 없으면 타입 오류가 난다. */
export function IconButton({
  className = "",
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button type={type} className={`${iconButtonClass} ${className}`} {...props} />
  );
}
