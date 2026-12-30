import { ISPFxAdaptiveCard, BaseAdaptiveCardQuickView } from '@microsoft/sp-adaptive-card-extension-base';
import * as strings from 'MinimalAdaptiveCardExtensionStrings';
import template from './template/ItemQuickViewTemplate.json';
import {
  IMinimalAdaptiveCardExtensionProps,
  IMinimalAdaptiveCardExtensionState
} from '../MinimalAdaptiveCardExtension';

export interface IItemQuickViewData {
  subTitle: string;
  title: string;
}

export class ItemQuickView extends BaseAdaptiveCardQuickView<
  IMinimalAdaptiveCardExtensionProps,
  IMinimalAdaptiveCardExtensionState,
  IItemQuickViewData
> {
  public get data(): IItemQuickViewData {
    return {
      subTitle: strings.SubTitle,
      title: strings.Title
    };
  }

  public get template(): ISPFxAdaptiveCard {
    return template as ISPFxAdaptiveCard;
  }
}
