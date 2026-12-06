/** Shows the fruit photo if there is one, otherwise its emoji. Fills its (relative) parent. */
export default function FruitImage({
  imageUrl,
  emoji,
  alt,
  emojiClass = "text-6xl",
}: {
  imageUrl: string | null;
  emoji: string;
  alt: string;
  emojiClass?: string;
}) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />;
  }
  return (
    <span className={`absolute inset-0 grid place-items-center ${emojiClass}`} aria-hidden>
      {emoji}
    </span>
  );
}
