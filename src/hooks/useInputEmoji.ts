import { useRef, useCallback } from 'react';

export const useInputEmoji = (value: string, setValue: (value: string) => void) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const insertEmoji = useCallback((emoji: string) => {
    const input = inputRef.current;
    if (!input) {
      // Fallback se não tiver referência, adiciona no final
      setValue(value + emoji);
      return;
    }

    const startPos = input.selectionStart || 0;
    const endPos = input.selectionEnd || 0;

    // Insere o emoji na posição do cursor
    const newValue = value.substring(0, startPos) + emoji + value.substring(endPos);
    setValue(newValue);

    // Reposiciona o cursor após o emoji
    setTimeout(() => {
      if (input) {
        input.focus();
        const newCursorPos = startPos + emoji.length;
        input.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  }, [value, setValue]);

  return { inputRef, insertEmoji };
};