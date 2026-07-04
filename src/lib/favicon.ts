// Utility function to get favicon URL for a given domain
export const getFaviconUrl = (url: string): string => {
  try {
    const domain = new URL(url).hostname;
    // Using Google's favicon service as it's free and reliable
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch (error) {
    // Fallback for invalid URLs
    return '';
  }
};

// Function to extract domain from URL
export const extractDomain = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch (error) {
    return url;
  }
};
