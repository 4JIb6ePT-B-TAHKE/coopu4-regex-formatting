import { PluginSettingTab, App, Setting, TextComponent, ExtraButtonComponent } from "obsidian";
import Cp4RegexFormattingPlugin from "src/main";

export interface Cp4PluginSettings {
    formattingRules: RegexFormattingRule[];
}

export const SETTINGS_WITH_DEFAULT_VALUES: Cp4PluginSettings = {
    formattingRules: [
        {
            regex: '^\s*!!!.*',
            cssClass: 'css-class',
        },
    ]
}

interface RegexFormattingRule {
    regex: string;
    cssClass: string;
}

export class Cp4SettingTab extends PluginSettingTab {
    plugin: Cp4RegexFormattingPlugin;

    constructor(app: App, plugin: Cp4RegexFormattingPlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl: settingTabHtmlContainer } = this;
        settingTabHtmlContainer.empty();

        this.renderControlElementsForRulesCollection(settingTabHtmlContainer);
        this.renderInputRecordsForRulesCollection(settingTabHtmlContainer);
    }

    private renderControlElementsForRulesCollection(settingTabHtmlContainer: HTMLElement) {
		new Setting(settingTabHtmlContainer)
			.addButton((button) => {
				button
					.setButtonText("Add Regex")
					.setTooltip("Add a new regex")
					.onClick(async () => {
						this.plugin.settings.formattingRules.push({
							regex: "",
							cssClass: "",
						});
						await this.plugin.savePluginSettings();
						await this.display();
					});
			});
    }

    private renderInputRecordsForRulesCollection(settingTabHtmlContainer: HTMLElement) {
        for (const [i, formattingRule] of this.plugin.settings.formattingRules.entries()) {
            new Setting(settingTabHtmlContainer)
                .setName('Rule #' + i)
                .setClass("coopu4-formatting-rule-setting")
                .addExtraButton((button) => this.createMoveUpButtonForFormattingRuleInputRecord(button, formattingRule))
                .addExtraButton((button) => this.createMoveDownButtonForFormattingRuleInputRecord(button, formattingRule))
                .addText((text) => this.createRegexFieldForFormattingRuleInputRecord(text, formattingRule))
                .addText((text) => this.createCssClassFieldForFormattingRuleInputRecord(text, formattingRule))
                .addExtraButton((button) => this.createDeleteButtonForFormattingRuleInputRecord(button, formattingRule))
        }
    }

    private createRegexFieldForFormattingRuleInputRecord(text: TextComponent, formattingRule: RegexFormattingRule) {
        text
            .setValue(formattingRule.regex)
            .onChange(async (value: string) => {
                formattingRule.regex = value;
                await this.plugin.savePluginSettings();
            });
    }

    private createCssClassFieldForFormattingRuleInputRecord(text: TextComponent, formattingRule: RegexFormattingRule) {
        text
            .setValue(formattingRule.cssClass)
            .onChange(async (value: string) => {
                formattingRule.cssClass = value;
                await this.plugin.savePluginSettings();
            });
    }

    private createDeleteButtonForFormattingRuleInputRecord(button: ExtraButtonComponent, formattingRule: RegexFormattingRule) {
        button
            .setIcon("trash")
            .setTooltip("Delete this regex")
            .onClick(async () => {
                this.plugin.settings.formattingRules.remove(formattingRule);
                await this.plugin.savePluginSettings();
                await this.display();
            });
    }

    private createMoveUpButtonForFormattingRuleInputRecord(button: ExtraButtonComponent, formattingRule: RegexFormattingRule) {
        button
            .setIcon("chevron-up")
            .setTooltip("Move up")
            .onClick(async () => {
                const updatedFormattingRulesCollection: RegexFormattingRule[] = [];
                for (const formattingRulesCollectionItem of this.plugin.settings.formattingRules) {
                    if (formattingRulesCollectionItem === formattingRule) {
                        const formattingRuleAbove = updatedFormattingRulesCollection.pop();
                        updatedFormattingRulesCollection.push(formattingRulesCollectionItem);
                        if (formattingRuleAbove) updatedFormattingRulesCollection.push(formattingRuleAbove);
                    }
                    else {
                        updatedFormattingRulesCollection.push(formattingRulesCollectionItem);
                    }
                }
                this.plugin.settings.formattingRules = updatedFormattingRulesCollection;
                await this.plugin.savePluginSettings();
                await this.display();
            });
    }
    
    private createMoveDownButtonForFormattingRuleInputRecord(button: ExtraButtonComponent, formattingRule: RegexFormattingRule) {
        button
            .setIcon("chevron-down")
            .setTooltip("Move down")
            .onClick(async () => {
                const updatedFormattingRulesCollection: RegexFormattingRule[] = [];
                for (const formattingRulesCollectionItem of this.plugin.settings.formattingRules.reverse()) {
                    if (formattingRulesCollectionItem === formattingRule) {
                        const formattingRuleBelow = updatedFormattingRulesCollection.shift();
                        updatedFormattingRulesCollection.unshift(formattingRulesCollectionItem);
                        if (formattingRuleBelow) updatedFormattingRulesCollection.unshift(formattingRuleBelow);
                    }
                    else {
                        updatedFormattingRulesCollection.unshift(formattingRulesCollectionItem);
                    }
                }
                this.plugin.settings.formattingRules = updatedFormattingRulesCollection;
                await this.plugin.savePluginSettings();
                await this.display();
            });
    }
}
