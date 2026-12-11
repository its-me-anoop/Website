import Image from "next/image";

export function Mark({
  size = 36,
  priority = false,
}: {
  size?: number;
  priority?: boolean;
}) {
  return (
    <Image
      src="/flutterly-logo.png"
      alt=""
      width={size}
      height={size}
      priority={priority}
    />
  );
}
