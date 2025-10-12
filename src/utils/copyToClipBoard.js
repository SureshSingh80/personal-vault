export async function copyToClipBoard(value,id,setCopied){
    if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value)
      .then(() => {
        setCopied((prev) => ({
          ...prev,
          [id]: true,
        }));
      })
      .catch((err) => {
        console.error('Clipboard copy failed:', err);
        alert("Copy failed. Try manually.");
      });
  } else {
    alert("Clipboard not supported in this environment.");
  }

    // Reset copied state after 2 seconds
    setTimeout(() => {
      setCopied((prev) => ({
        ...prev,
        [id]: false,
      }));
    }, 2000);
}