import * as ko from 'knockout';
import styles from './Knockout.module.scss';
import { IKnockoutWebPartProps } from './IKnockoutWebPartProps';

export interface IKnockoutBindingContext extends IKnockoutWebPartProps {
  shouter: KnockoutSubscribable<{}>;
}

export default class KnockoutViewModel {
  public description: KnockoutObservable<string> = ko.observable('');

  public labelClass: string = styles.label;
  public helloWorldClass: string = styles.helloWorld;
  public containerClass: string = styles.container;
  public rowClass: string = `ms-Grid-row ms-bgColor-themeDark ms-fontColor-white ${styles.row}`;
  public buttonClass: string = `ms-Button ${styles.button}`;

  constructor(bindings: IKnockoutBindingContext) {
    this.description(bindings.description);

    // When web part description is updated, change this view model's description.
    bindings.shouter.subscribe((value: string) => {
      this.description(value);
    }, this, 'description');
  }
}
