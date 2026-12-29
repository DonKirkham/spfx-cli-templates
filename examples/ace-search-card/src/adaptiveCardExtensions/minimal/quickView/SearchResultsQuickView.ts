import { ISPFxAdaptiveCard, BaseAdaptiveCardQuickView } from '@microsoft/sp-adaptive-card-extension-base';
import * as strings from 'MinimalAdaptiveCardExtensionStrings';
import template from './template/SearchResultsQuickViewTemplate.json';
import {
  IMinimalAdaptiveCardExtensionProps,
  IMinimalAdaptiveCardExtensionState
} from '../MinimalAdaptiveCardExtension';

export interface ISearchResultsQuickViewData {
  searchActionTitle: string;
  placeholder: string;
  queryString: string;
}

export class SearchResultsQuickView extends BaseAdaptiveCardQuickView<
  IMinimalAdaptiveCardExtensionProps,
  IMinimalAdaptiveCardExtensionState,
  ISearchResultsQuickViewData
> {
  public get data(): ISearchResultsQuickViewData {
    return {
      searchActionTitle: strings.SearchAction,
      placeholder: strings.Placeholder,
      queryString: this.state.queryString || ''
    };
  }

  public get template(): ISPFxAdaptiveCard {
    return template as ISPFxAdaptiveCard;
  }
}
