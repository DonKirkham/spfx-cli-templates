import * as React from 'react';
import * as ReactDom from 'react-dom';
import { Version } from '@microsoft/sp-core-library';
import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import {
  IPropertyPaneConfiguration,
  PropertyPaneTextField
} from '@microsoft/sp-property-pane';

import * as strings from '<%= componentName.pascal %>WebPartStrings';
import <%= componentName.pascal %> from './components/<%= componentName.pascal %>';
import { I<%= componentName.pascal %>Props } from './components/I<%= componentName.pascal %>Props';

export interface I<%= componentName.pascal %>WebPartProps {
  description: string;
}

export default class <%= componentName.pascal %>WebPart extends BaseClientSideWebPart<I<%= componentName.pascal %>WebPartProps> {

  public render(): void {
    const element: React.ReactElement<I<%= componentName.pascal %>Props > = React.createElement(
      <%= componentName.pascal %>,
      {
        description: this.properties.description
      }
    );

    ReactDom.render(element, this.domElement);
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse('1.0');
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField('description', {
                  label: strings.DescriptionFieldLabel
                })
              ]
            }
          ]
        }
      ]
    };
  }
}
