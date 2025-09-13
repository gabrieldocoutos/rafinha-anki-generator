function formatAnkiCloze(text) {
  // 1) Replace words with preview (WORD/PREVIEW)
  text = text.replace(
    /([A-ZÁÉÍÓÚÂÊÎÔÛÃÕÇ]{2,})\/([A-ZÁÉÍÓÚÂÊÎÔÛÃÕÇ]{2,})/g,
    (match, word, preview) => {
      return `{{c1::<font color="#7fffd4">${word.toLowerCase()}</font>::<font color="#ff0000">${preview.toLowerCase()}</font>}}`;
    }
  );

  // 2) Replace words without preview (only 2+ letters)
  text = text.replace(
    /([A-ZÁÉÍÓÚÂÊÎÔÛÃÕÇ]{2,})/g,
    (match, word) => {
      return `{{c1::<font color="#7fffd4">${word.toLowerCase()}</font>}}`;
    }
  );

  // 3) Highlight ;v;word;
  text = text.replace(
    /;v;([^;]+);/g,
    (match, word) => `<span style="background-color: #90ee90">${word}</span>`
  );

  // 4) Highlight ;r;word;
  text = text.replace(
    /;r;([^;]+);/g,
    (match, word) => `<span style="background-color: #ffb6c1">${word}</span>`
  );

  return text;
}



document.addEventListener('DOMContentLoaded', function() {
  const inputText = document.getElementById('input-text');
  const outputText = document.getElementById('output-text');
  const copyButton = document.getElementById('copy-button');
  const successMessage = document.getElementById('success-message');

  // Update output whenever input changes
  inputText.addEventListener('input', function() {
    const result = formatAnkiCloze(this.value);
    outputText.value = result;
  });

  // Copy to clipboard functionality
  copyButton.addEventListener('click', async function() {
    if (outputText.value.trim() === '') {
      return;
    }

    try {
      await navigator.clipboard.writeText(outputText.value);

      // Show success message
      successMessage.classList.remove('hidden');
      copyButton.innerHTML = '✨ Copiado!';

      // Reset after 2 seconds
      setTimeout(() => {
        successMessage.classList.add('hidden');
        copyButton.innerHTML = '💗 Copiar';
      }, 2000);

    } catch (err) {
      // Fallback for older browsers
      try {
        outputText.select();
        outputText.setSelectionRange(0, 99999); // For mobile devices

        // Try the modern way first
        if (document.queryCommandSupported && document.queryCommandSupported('copy')) {
          document.execCommand('copy');

          successMessage.classList.remove('hidden');
          copyButton.innerHTML = '✨ Copiado!';

          setTimeout(() => {
            successMessage.classList.add('hidden');
            copyButton.innerHTML = '💗 Copiar';
          }, 2000);
        }
      } catch (fallbackErr) {
        // If all fails, just show the text is ready to copy
        copyButton.innerHTML = '📋 Selecione o texto';
        setTimeout(() => {
          copyButton.innerHTML = '💗 Copiar';
        }, 2000);
      }
    }
  });
});


