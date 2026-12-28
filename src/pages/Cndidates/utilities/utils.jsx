// src/utils/index.js
export const getImageForCache = (imageUrl, baseURL) => {
  if (!imageUrl) {
    return '/images/default-job-img.png';
  }

  let formattedUrl = imageUrl;
  if (!imageUrl.startsWith('http') && !imageUrl.startsWith('/media/')) {
    formattedUrl = `${baseURL}/media/${imageUrl.replace(/^\/?/, '')}`;
  } else if (imageUrl.startsWith('/')) {
    formattedUrl = `${baseURL}${imageUrl}`;
  }

  return formattedUrl;
};