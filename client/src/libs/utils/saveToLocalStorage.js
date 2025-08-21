/* eslint-disable */
function saveToLocalStorage(key, value) {
  try {
    const jsonData = JSON.stringify(value);
    localStorage.setItem(key, jsonData);
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

export default saveToLocalStorage;
