import * as React from 'react';
import styles from './<%= componentName.pascal %>.module.scss';
import { I<%= componentName.pascal %>Props } from './I<%= componentName.pascal %>Props';
import { escape } from '@microsoft/sp-lodash-subset';

export default class <%= componentName.pascal %> extends React.Component<I<%= componentName.pascal %>Props, void> {
  public render(): React.ReactElement<I<%= componentName.pascal %>Props> {
    return (
      <div className={styles.<%= componentName.camel %>}>
        <div className={styles.container}>
          <div className={`ms-Grid-row ms-bgColor-themeDark ms-fontColor-white ${styles.row}`}>
            <div className="ms-Grid-col ms-u-lg10 ms-u-xl8 ms-u-xlPush2 ms-u-lgPush1">
              <span className="ms-font-xl ms-fontColor-white">Welcome to SharePoint!</span>
              <p className="ms-font-l ms-fontColor-white">Customize SharePoint experiences using Web Parts.</p>
              <p className="ms-font-l ms-fontColor-white">{escape(this.props.description)}</p>
              <a href="https://aka.ms/spfx" className={styles.button}>
                <span className={styles.label}>Learn more</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
