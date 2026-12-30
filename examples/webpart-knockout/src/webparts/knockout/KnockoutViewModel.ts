import * as ko from 'knockout';
import styles from './Knockout.module.scss';
import { IKnockoutWebPartProps } from './KnockoutWebPart';

export interface IKnockoutBindingContext extends IKnockoutWebPartProps {
  shouter: KnockoutSubscribable<{}>;
}

export default class KnockoutViewModel {
  public description: KnockoutObservable<string> = ko.observable('');

  public knockoutClass: string = styles.knockout;
  public containerClass: string = styles.container;
  public rowClass: string = styles.row;
  public columnClass: string = styles.column;
  public titleClass: string = styles.title;
  public subTitleClass: string = styles.subTitle;
  public descriptionClass: string = styles.description;
  public buttonClass: string = styles.button;
  public labelClass: string = styles.label;

  constructor(bindings: IKnockoutBindingContext) {
    this.description(bindings.description);

    // When web part description is updated, change this view model's description.
    bindings.shouter.subscribe((value: string) => {
      this.description(value);
    }, this, 'description');
  }
}
