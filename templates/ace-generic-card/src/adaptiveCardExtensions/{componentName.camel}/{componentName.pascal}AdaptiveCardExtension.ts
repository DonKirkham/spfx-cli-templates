import { IPropertyPaneConfiguration } from '@microsoft/sp-property-pane';
import { BaseAdaptiveCardExtension } from '@microsoft/sp-adaptive-card-extension-base';
import { CardView } from './cardView/CardView';
import { QuickView } from './quickView/QuickView';
import { <%= componentName.pascal %>PropertyPane } from './<%= componentName.pascal %>PropertyPane';

export interface I<%= componentName.pascal %>AdaptiveCardExtensionProps {
  title: string;
  description: string;
  iconProperty: string;
}

export interface I<%= componentName.pascal %>AdaptiveCardExtensionState {
  description: string;
}

const CARD_VIEW_REGISTRY_ID: string = '<%= componentName.pascal %>_CARD_VIEW';
export const QUICK_VIEW_REGISTRY_ID: string = '<%= componentName.pascal %>_QUICK_VIEW';

export default class <%= componentName.pascal %>AdaptiveCardExtension extends BaseAdaptiveCardExtension<
  I<%= componentName.pascal %>AdaptiveCardExtensionProps,
  I<%= componentName.pascal %>AdaptiveCardExtensionState
> {
  private _deferredPropertyPane: <%= componentName.pascal %>PropertyPane | undefined;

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
      /* webpackChunkName: '<%= componentName.pascal %>-property-pane'*/
      './<%= componentName.pascal %>PropertyPane'
    )
      .then(
        (component) => {
          this._deferredPropertyPane = new component.<%= componentName.pascal %>PropertyPane();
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
