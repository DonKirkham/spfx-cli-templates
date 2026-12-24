import * as ko from 'knockout';
import styles from './<%= componentName.pascal %>.module.scss';
import { I<%= componentName.pascal %>WebPartProps } from './I<%= componentName.pascal %>WebPartProps';

export interface I<%= componentName.pascal %>BindingContext extends I<%= componentName.pascal %>WebPartProps {
  shouter: KnockoutSubscribable<{}>;
}

export default class <%= componentName.pascal %>ViewModel {
  public description: KnockoutObservable<string> = ko.observable('');

  public labelClass: string = styles.label;
  public <%= componentName.camel %>Class: string = styles.<%= componentName.camel %>;
  public containerClass: string = styles.container;
  public rowClass: string = `ms-Grid-row ms-bgColor-themeDark ms-fontColor-white ${styles.row}`;
  public buttonClass: string = `ms-Button ${styles.button}`;

  constructor(bindings: I<%= componentName.pascal %>BindingContext) {
    this.description(bindings.description);

    // When web part description is updated, change this view model's description.
    bindings.shouter.subscribe((value: string) => {
      this.description(value);
    }, this, 'description');
  }
}
