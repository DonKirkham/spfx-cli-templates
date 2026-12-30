import { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseAdaptiveCardExtension } from '@microsoft/sp-adaptive-card-extension-base';
import { CardView } from './cardView/CardView';
import { QuickView } from './quickView/QuickView';
import { GenericPrimaryTextPropertyPane } from './GenericPrimaryTextPropertyPane';

export interface IGenericPrimaryTextAdaptiveCardExtensionProps {
  title: string;
}

export interface IGenericPrimaryTextAdaptiveCardExtensionState {
}

const CARD_VIEW_REGISTRY_ID: string = 'GenericPrimaryText_CARD_VIEW';
export const QUICK_VIEW_REGISTRY_ID: string = 'GenericPrimaryText_QUICK_VIEW';

export default class GenericPrimaryTextAdaptiveCardExtension extends BaseAdaptiveCardExtension<
  IGenericPrimaryTextAdaptiveCardExtensionProps,
  IGenericPrimaryTextAdaptiveCardExtensionState
> {
  private _deferredPropertyPane: GenericPrimaryTextPropertyPane | undefined;

  public onInit(): Promise<void> {
    this.state = { };

    this.cardNavigator.register(CARD_VIEW_REGISTRY_ID, () => new CardView());
    this.quickViewNavigator.register(QUICK_VIEW_REGISTRY_ID, () => new QuickView());

    return Promise.resolve();
  }

  protected loadPropertyPaneResources(): Promise<void> {
    return import(
      /* webpackChunkName: 'GenericPrimaryText-property-pane'*/
      './GenericPrimaryTextPropertyPane'
    )
      .then(
        (component) => {
          this._deferredPropertyPane = new component.GenericPrimaryTextPropertyPane();
        }
      );
  }

  protected renderCard(): string | undefined {
    return CARD_VIEW_REGISTRY_ID;
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return this._deferredPropertyPane?.getPropertyPaneConfiguration();
  }
}
