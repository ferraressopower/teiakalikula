import { useRef, useCallback } from 'react';

export const useTextareaEmoji = (value: string, setValue: (value: string) => void) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertEmoji = useCallback((emoji: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      // Fallback se não tiver referência, adiciona no final
      setValue(value + emoji);
      return;
    }

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;

    // Insere o emoji na posição do cursor
    const newValue = value.substring(0, startPos) + emoji + value.substring(endPos);
    setValue(newValue);

    // Reposiciona o cursor após o emoji
    setTimeout(() => {
      if (textarea) {
        textarea.focus();
        const newCursorPos = startPos + emoji.length;
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  }, [value, setValue]);

  return { textareaRef, insertEmoji };
};