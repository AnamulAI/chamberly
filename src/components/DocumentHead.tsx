import { useEffect } from 'react';

interface Props {
  title: string;
  description: string;
}

/**
 * Updates document.title and the meta[name="description"] element.
 * Creates the meta tag if it doesn't exist.
 */
export default function DocumentHead({ title, description }: Props) {
  useEffect(() => {
    document.title = title;

    let meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [title, description]);

  return null;
}
