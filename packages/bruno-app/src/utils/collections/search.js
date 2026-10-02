import { flattenItems, isItemARequest, isItemAFile } from './index';
import filter from 'lodash/filter';
import find from 'lodash/find';

export const doesRequestMatchSearchText = (request, searchText = '') => {
  return request?.name?.toLowerCase().includes(searchText.toLowerCase());
};

export const doesFileMatchSearchText = (file, searchText = '') => {
  return file?.name?.toLowerCase().includes(searchText.toLowerCase());
};

export const doesFolderHaveItemsMatchSearchText = (item, searchText = '') => {
  let flattenedItems = flattenItems(item.items);
  let matchingItems = filter(flattenedItems, (i) => (isItemARequest(i) || isItemAFile(i)) && !i.isTransient);

  return find(matchingItems, (i) => doesRequestMatchSearchText(i, searchText));
};

export const doesCollectionHaveItemsMatchingSearchText = (collection, searchText = '') => {
  let flattenedItems = flattenItems(collection.items);
  let matchingItems = filter(flattenedItems, (i) => (isItemARequest(i) || isItemAFile(i)) && !i.isTransient);

  return find(matchingItems, (i) => doesRequestMatchSearchText(i, searchText));
};
