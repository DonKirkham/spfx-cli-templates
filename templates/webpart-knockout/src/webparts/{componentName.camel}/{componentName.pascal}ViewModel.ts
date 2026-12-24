import * as ko from 'knockout';
import styles from './<%= componentName.pascal %>.module.scss';
import { I<%= componentName.pascal %>WebPartProps } from './<%= componentName.pascal %>WebPart';

export interface I<%= componentName.pascal %>BindingContext extends I<%= componentName.pascal %>WebPartProps {
  shouter: KnockoutSubscribable<{}>;
}

export default class <%= componentName.pascal %>ViewModel {
  public description: KnockoutObservable<string> = ko.observable('');

  public <%= componentName.camel %>Class: string = styles.<%= componentName.camel %>;
  public containerClass: string = styles.container;
  public rowClass: string = styles.row;
  public columnClass: string = styles.column;
  public titleClass: string = styles.title;
  public subTitleClass: string = styles.subTitle;
  public descriptionClass: string = styles.description;
  public buttonClass: string = styles.button;
  public labelClass: string = styles.label;

  constructor(bindings: I<%= componentName.pascal %>BindingContext) {
    this.description(bindings.description);

    // When web part description is updated, change this view model's description.
    bindings.shouter.subscribe((value: string) => {
      this.description(value);
    }, this, 'description');
  }
}
