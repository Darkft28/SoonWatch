import toast from 'react-hot-toast';

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  switch (type) {
    case 'success':
      return toast.success(message);
    case 'error':
      return toast.error(message);
    default:
      return toast(message);
  }
}

export function showAddedToast(title: string) {
  toast.success(`"${title}" ajouté à la liste`, {
    icon: '🎬',
  });
}

export function showRemovedToast(title: string) {
  toast(`"${title}" retiré de la liste`, {
    icon: '🗑️',
  });
}

export function showWatchedToast(title: string, watched: boolean) {
  toast.success(`"${title}" marqué comme ${watched ? 'vu' : 'non vu'}`, {
    icon: watched ? '✅' : '⏳',
  });
}
