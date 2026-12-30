import { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseAdaptiveCardExtension } from '@microsoft/sp-adaptive-card-extension-base';
import { CardView } from './cardView/CardView';
import { QuickView } from './quickView/QuickView';
import { GenericImagePropertyPane } from './GenericImagePropertyPane';

export interface IGenericImageAdaptiveCardExtensionProps {
  title: string;
  description: string;
  iconProperty: string;
}

export interface IGenericImageAdaptiveCardExtensionState {
  description: string;
}

const CARD_VIEW_REGISTRY_ID: string = 'GenericImage_CARD_VIEW';
export const QUICK_VIEW_REGISTRY_ID: string = 'GenericImage_QUICK_VIEW';

export default class GenericImageAdaptiveCardExtension extends BaseAdaptiveCardExtension<
  IGenericImageAdaptiveCardExtensionProps,
  IGenericImageAdaptiveCardExtensionState
> {
  private _deferredPropertyPane: GenericImagePropertyPane | undefined;

  public onInit(): Promise<void> {
    this.state = {
      description: this.properties.description
    };

    this.cardNavigator.register(CARD_VIEW_REGISTRY_ID, () => new CardView());
    this.quickViewNavigator.register(QUICK_VIEW_REGISTRY_ID, () => new QuickView());

    return Promise.resolve();
  }

  public get title(): string {
    return this.properties.title;
  }

  protected get iconProperty(): string {
    return this.properties.iconProperty || require('./assets/SharePointLogo.svg');
  }

  protected loadPropertyPaneResources(): Promise<void> {
    return import(
      /* webpackChunkName: 'GenericImage-property-pane'*/
      './GenericImagePropertyPane'
    )
      .then(
        (component) => {
          this._deferredPropertyPane = new component.GenericImagePropertyPane();
        }
      );
  }

  protected renderCard(): string | undefined {
    return CARD_VIEW_REGISTRY_ID;
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return this._deferredPropertyPane!.getPropertyPaneConfiguration();
  }
}
